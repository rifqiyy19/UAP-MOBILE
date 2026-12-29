import { useEffect, useMemo, useState } from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable,
  StyleSheet, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

type ProgressUser = {
  id: string;
  name: string;
  email: string;
  progress: number;
};

export default function MonitoringProgress() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<ProgressUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const [profilesResult, tasksResult, progressResult] = await Promise.all([
          supabase
            .from('profiles')
            .select('id, full_name, email, role')
            .eq('role', 'user'),
          supabase
            .from('onboarding_tasks')
            .select('id')
            .eq('is_active', true),
          supabase
            .from('user_progress')
            .select('user_id, task_id, is_completed'),
        ]);

        if (profilesResult.error) throw profilesResult.error;
        if (tasksResult.error) throw tasksResult.error;
        if (progressResult.error) throw progressResult.error;

        if (!active) return;

        const tasks = tasksResult.data ?? [];
        const progressRows = progressResult.data ?? [];

        const mappedUsers = (profilesResult.data ?? []).map(profile => {
          const completedTasks = progressRows.filter(
            row => row.user_id === profile.id &&
              row.is_completed === true &&
              tasks.some(task => task.id === row.task_id)
          ).length;

          const percentage = tasks.length
            ? Math.round((completedTasks / tasks.length) * 100)
            : 0;

          return {
            id: profile.id,
            name: profile.full_name || 'Tanpa Nama',
            email: profile.email || '-',
            progress: Math.min(percentage, 100),
          };
        });

        setUsers(mappedUsers);
      } catch (error: any) {
        console.error('Gagal memuat progres:', error);
        if (active) {
          Alert.alert(
            'Gagal Memuat Progres',
            error.message || 'Periksa koneksi Supabase dan kebijakan RLS.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const channelName = `admin-progress-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_progress' },
        () => {
          if (active) void loadProgress();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          if (active) void loadProgress();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'onboarding_tasks' },
        () => {
          if (active) void loadProgress();
        }
      );

    void loadProgress();

    channel.subscribe(status => {
      if (status === 'CHANNEL_ERROR') {
        console.error('Realtime Monitoring Progres gagal terhubung.');
      }
    });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const keyword = search.toLowerCase();
    return users.filter(user =>
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword)
    );
  }, [search, users]);

  const completed = users.filter(user => user.progress === 100).length;
  const inProgress = users.filter(user => user.progress > 0 && user.progress < 100).length;
  const notStarted = users.filter(user => user.progress === 0).length;

  function getStatus(progress: number) {
    if (progress === 100) return 'Selesai';
    if (progress === 0) return 'Belum Mulai';
    return 'Dalam Proses';
  }

  function getStatusColor(progress: number) {
    if (progress === 100) return '#34D399';
    if (progress === 0) return '#F87171';
    return '#60A5FA';
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹  Kembali</Text>
        </Pressable>

        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.heading}>Monitoring Progres</Text>
        <Text style={styles.subtitle}>Pantau perkembangan onboarding pengguna.</Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>TOTAL PENGGUNA</Text>
          <Text style={styles.total}>{users.length}</Text>
          <Text style={styles.summaryHint}>Pengguna dengan akun terdaftar</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{completed}</Text>
            <Text style={styles.statLabel}>Selesai</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#60A5FA' }]}>{inProgress}</Text>
            <Text style={styles.statLabel}>Proses</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#F87171' }]}>{notStarted}</Text>
            <Text style={styles.statLabel}>Belum</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Progres Pengguna</Text>
        <TextInput
          style={styles.search}
          placeholder="Cari nama atau email..."
          placeholderTextColor="#718096"
          value={search}
          onChangeText={setSearch}
        />

        {loading && <ActivityIndicator color="#60A5FA" />}

        {!loading && filteredUsers.map(user => (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.email}>{user.email}</Text>
              </View>
              <Text style={[styles.percentage, { color: getStatusColor(user.progress) }]}>
                {user.progress}%
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View style={[
                styles.progressFill,
                {
                  width: `${user.progress}%`,
                  backgroundColor: getStatusColor(user.progress),
                }
              ]} />
            </View>
            <Text style={[styles.status, { color: getStatusColor(user.progress) }]}>
              {getStatus(user.progress)}
            </Text>
          </View>
        ))}

        {!loading && filteredUsers.length === 0 && (
          <Text style={styles.empty}>
            {search ? 'Pengguna tidak ditemukan.' : 'Belum ada pengguna terdaftar.'}
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { padding: 22, paddingBottom: 40 },
  backButton: { marginBottom: 24, alignSelf: 'flex-start' },
  backText: { color: '#60A5FA', fontSize: 15, fontWeight: '700' },
  brand: { color: '#60A5FA', fontSize: 13, fontWeight: '900', letterSpacing: 2 },
  heading: { color: '#F8FAFC', fontSize: 27, fontWeight: '900', marginTop: 12 },
  subtitle: { color: '#94A3B8', fontSize: 14, marginTop: 7, marginBottom: 22 },
  summaryCard: { backgroundColor: '#1D4ED8', borderRadius: 20, padding: 22 },
  summaryLabel: { color: '#DBEAFE', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  total: { color: '#FFFFFF', fontSize: 38, fontWeight: '900', marginTop: 5 },
  summaryHint: { color: '#DBEAFE', fontSize: 12, marginTop: 3 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  statCard: { flex: 1, backgroundColor: '#172338', borderRadius: 15, padding: 14 },
  statNumber: { color: '#34D399', fontSize: 24, fontWeight: '900' },
  statLabel: { color: '#94A3B8', fontSize: 11, marginTop: 5 },
  sectionTitle: { color: '#F8FAFC', fontSize: 18, fontWeight: '800', marginTop: 28, marginBottom: 13 },
  search: { backgroundColor: '#172338', color: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 14 },
  userCard: { backgroundColor: '#172338', borderRadius: 16, padding: 16, marginBottom: 12 },
  userTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#263B60', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#93C5FD', fontSize: 17, fontWeight: '900' },
  userInfo: { flex: 1, marginLeft: 11 },
  userName: { color: '#F8FAFC', fontSize: 14, fontWeight: '800' },
  email: { color: '#94A3B8', fontSize: 11, marginTop: 4 },
  percentage: { fontSize: 17, fontWeight: '900' },
  progressTrack: { height: 8, backgroundColor: '#29364B', borderRadius: 10, marginTop: 17, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 8 },
  status: { fontSize: 11, fontWeight: '800', marginTop: 9 },
  empty: { color: '#94A3B8', textAlign: 'center', padding: 25 },
});


