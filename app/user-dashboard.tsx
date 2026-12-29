import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { sendTaskCompletionNotification } from '../utils/notificationService';

export default function UserDashboard() {
  const router = useRouter();
  const { profile, user } = useAuth();

  const displayName = profile?.full_name?.trim() || 'User';
  const initial = displayName.charAt(0).toUpperCase();

  type DashboardTask = {
    id: string;
    title: string;
    done: boolean;
  };

  const [tasks, setTasks] = useState<DashboardTask[]>([]);
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadUnreadCount() {
        if (!user?.id) {
          setUnreadCount(0);
          return;
        }

        const [announcementsResult, readsResult] = await Promise.all([
          supabase
            .from('announcements')
            .select('id')
            .eq('is_published', true),

          supabase
            .from('announcement_reads')
            .select('announcement_id')
            .eq('user_id', user.id),
        ]);

        if (announcementsResult.error || readsResult.error) {
          console.error(
            '[NOTIFICATION] Gagal memuat status:',
            announcementsResult.error || readsResult.error
          );
          return;
        }

        if (!active) return;

        const readIds = new Set(
          (readsResult.data ?? []).map(item => item.announcement_id)
        );

        const unread = (announcementsResult.data ?? []).filter(
          item => !readIds.has(item.id)
        ).length;

        setUnreadCount(unread);
      }

      loadUnreadCount();

      return () => {
        active = false;
      };
    }, [user?.id])
  );

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      console.log('[CHECKLIST] User ID:', user?.id);
      if (!user?.id) {
        setTasks([]);
        setTasksLoaded(true);
        return;
      }

      try {
        const [tasksResult, progressResult] = await Promise.all([
          supabase
            .from('onboarding_tasks')
            .select('id, title, sort_order')
            .eq('is_active', true)
            .order('sort_order', { ascending: true }),
          supabase
            .from('user_progress')
            .select('task_id, is_completed')
            .eq('user_id', user.id),
        ]);

        console.log('[CHECKLIST] Tasks:', tasksResult.data);
        console.log('[CHECKLIST] Progress:', progressResult.data);
        if (tasksResult.error) throw tasksResult.error;
        if (progressResult.error) throw progressResult.error;

        if (!active) return;

        const progressMap = new Map(
          (progressResult.data ?? []).map(row => [
            row.task_id,
            row.is_completed === true,
          ])
        );

        setTasks(
          (tasksResult.data ?? []).map(task => ({
            id: task.id,
            title: task.title,
            done: progressMap.get(task.id) ?? false,
          }))
        );
      } catch (error: any) {
        console.error('Gagal memuat tahapan onboarding:', error);
        Alert.alert(
          'Gagal Memuat Progres',
          error.message || 'Periksa koneksi Supabase dan kebijakan RLS.'
        );
      } finally {
        if (active) setTasksLoaded(true);
      }
    }

    setTasksLoaded(false);
    loadTasks();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const completed = tasks.filter(task => task.done).length;
  const progress = tasks.length > 0
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  async function toggleTask(id: string) {
    if (!user?.id || !tasksLoaded) return;

    const currentTask = tasks.find(task => task.id === id);
    if (!currentTask) return;

    const nextDone = !currentTask.done;
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, done: nextDone } : task
    );

    setTasks(updatedTasks);

    const now = new Date().toISOString();

    const { error } = await supabase
      .from('user_progress')
      .upsert(
        {
          user_id: user.id,
          task_id: id,
          is_completed: nextDone,
          completed_at: nextDone ? now : null,
          updated_at: now,
        },
        { onConflict: 'user_id,task_id' }
      );

    if (error) {
      setTasks(previous =>
        previous.map(task =>
          task.id === id ? { ...task, done: currentTask.done } : task
        )
      );

      console.error('Gagal menyimpan progres:', error);
      Alert.alert(
        'Gagal Menyimpan',
        error.message || 'Progres belum berhasil disimpan ke server.'
      );
    } else if (nextDone) {
      try {
        await sendTaskCompletionNotification(currentTask.title);
      } catch (notificationError) {
        console.warn('Notifikasi gagal dikirim:', notificationError);
      }
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>ONBOARDING</Text>
            <Text style={styles.subtitle}>USER DASHBOARD</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.notificationButton}
              onPress={() => router.push('/user-announcements')}
            >
              <Text style={styles.notificationIcon}>{'\u{1F514}'}</Text>

              {unreadCount > 0 && (
                <View style={styles.notificationBadge} />
              )}
            </Pressable>

            <Pressable
              style={styles.avatar}
              onPress={() => router.push('/profile')}
            >
              <Text style={styles.avatarText}>{initial}</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.greeting}>Hello, {displayName}!</Text>
        <Text style={styles.description}>
          Selamat datang kembali. Yuk lanjutkan perjalanan onboarding-mu!
        </Text>

        <View style={styles.progressCard}>
          <Text style={styles.cardLabel}>YOUR PROGRESS</Text>

          <View style={styles.progressRow}>
            <Text style={styles.cardTitle}>Perjalanan Onboarding</Text>
            <Text style={styles.percent}>{progress}%</Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>

          <Text style={styles.muted}>
            {completed} dari {tasks.length} tahapan selesai
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Ringkasan Aktivitas</Text>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>{'\u{1F4DA}'}</Text>
            <Text style={styles.statNumber}>{tasks.length}</Text>
            <Text style={styles.muted}>Total Materi</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>✓</Text>
            <Text style={styles.statNumber}>{completed}</Text>
            <Text style={styles.muted}>Selesai</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>✓</Text>
            <Text style={styles.statNumber}>{tasks.length - completed}</Text>
            <Text style={styles.muted}>Tersisa</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Checklist Onboarding</Text>

        {!tasksLoaded && (
          <Text style={styles.muted}>Memuat progres...</Text>
        )}

        <Text style={styles.muted}>
          {tasksLoaded ? "Tekan tahapan untuk mengubah status." : "Memuat tahapan..."}
        </Text>

        <View style={styles.taskCard}>
          {tasks.map(task => (
            <Pressable
              key={task.id}
              style={styles.task}
              onPress={() => toggleTask(task.id)}
              disabled={!tasksLoaded}
            >
              <View style={[styles.checkbox, task.done && styles.checked]}>
                <Text style={styles.checkText}>
                  {task.done ? '✓' : ''}
                </Text>
              </View>

              <Text style={[styles.taskText, task.done && styles.doneText]}>
                {task.title}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={styles.announcementButton}
          onPress={() => router.push('/device-access')}
        >
          <Text style={styles.announcementIcon}>📱</Text>
          <View style={styles.announcementInfo}>
            <Text style={styles.announcementTitle}>Device Access</Text>
            <Text style={styles.announcementSubtitle}>
              Informasi perangkat dan pilih dokumen
            </Text>
          </View>
          <Text style={styles.announcementArrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.announcementButton}
          onPress={() => router.push('/user-announcements')}
        >
          <Text style={styles.announcementIcon}>{'\u{1F4E2}'}</Text>

          <View style={styles.announcementInfo}>
            <Text style={styles.announcementTitle}>
              Pengumuman Terbaru
            </Text>
            <Text style={styles.announcementSubtitle}>
              Lihat informasi dari Admin
            </Text>
          </View>

          <Text style={styles.announcementArrow}>›</Text>
        </Pressable>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{'\u{1F4AA}'} Keep Going!</Text>
          <Text style={styles.muted}>
            Selesaikan setiap tahapan untuk mendapatkan pengalaman onboarding yang maksimal.
          </Text>
        </View>

        <Text style={styles.footer}>
          YOUR EXPERIENCE. YOUR JOURNEY.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1120',
    paddingHorizontal: 22,
    paddingTop: 55,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#172B50',
    borderWidth: 1,
    borderColor: '#304568',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIcon: {
    fontSize: 21,
  },
  notificationBadge: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 1,
    borderColor: '#172B50',
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#5790FF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 5,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#3978F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 35,
  },
  description: {
    color: '#A0AEC0',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
    marginBottom: 25,
  },
  progressCard: {
    backgroundColor: '#172B50',
    borderRadius: 20,
    padding: 20,
  },
  cardLabel: {
    color: '#8BAEFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  percent: {
    color: '#6D9BFF',
    fontSize: 26,
    fontWeight: '800',
  },
  progressTrack: {
    height: 9,
    backgroundColor: '#304568',
    borderRadius: 10,
    marginTop: 18,
    overflow: 'hidden',
  },
  progressBar: {
    height: 9,
    backgroundColor: '#5790FF',
    borderRadius: 10,
  },
  muted: {
    color: '#A0AEC0',
    fontSize: 11,
    marginTop: 9,
    lineHeight: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 13,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#111D32',
    borderWidth: 1,
    borderColor: '#263650',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 21,
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    marginTop: 8,
  },
  taskCard: {
    backgroundColor: '#111D32',
    borderRadius: 17,
    paddingHorizontal: 15,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#263650',
  },
  task: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: '#263650',
    gap: 12,
  },
  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#5790FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: '#3978F6',
  },
  checkText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  taskText: {
    color: '#E2E8F0',
    fontSize: 12,
    flex: 1,
  },
  doneText: {
    color: '#718096',
    textDecorationLine: 'line-through',
  },
  announcementButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#172B50',
    borderRadius: 16,
    padding: 16,
    marginTop: 22,
    borderWidth: 1,
    borderColor: '#304568',
  },
  announcementIcon: {
    fontSize: 23,
    marginRight: 13,
  },
  announcementInfo: {
    flex: 1,
  },
  announcementTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  announcementSubtitle: {
    color: '#A0AEC0',
    fontSize: 11,
    marginTop: 5,
  },
  announcementArrow: {
    color: '#5790FF',
    fontSize: 27,
    fontWeight: '800',
  },
  infoCard: {
    backgroundColor: '#172B50',
    borderRadius: 16,
    padding: 17,
    marginTop: 22,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  footer: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700',
    marginTop: 25,
    marginBottom: 25,
  },
});








