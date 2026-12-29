import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, StatusBar,
  ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

type Announcement = {
  id: string;
  title: string;
  content: string;
  created_at: string;
};

export default function UserAnnouncements() {
  const router = useRouter();
  const { user } = useAuth();

  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);

      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('id, title, content, created_at')
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const announcements = data ?? [];

        if (!active) return;

        setItems(announcements);

        // Tandai pengumuman sebagai sudah dibaca oleh user ini.
        if (user?.id && announcements.length > 0) {
          const readRecords = announcements.map(item => ({
            announcement_id: item.id,
            user_id: user.id,
          }));

          const { error: readError } = await supabase
            .from('announcement_reads')
            .upsert(readRecords, {
              onConflict: 'announcement_id,user_id',
              ignoreDuplicates: true,
            });

          if (readError) {
            console.error(
              '[ANNOUNCEMENT] Gagal menyimpan status baca:',
              readError
            );

            if (active) {
              Alert.alert(
                'Status Baca Gagal',
                'Pengumuman berhasil dimuat, tetapi status baca belum berhasil disimpan.'
              );
            }
          }
        }
      } catch (error: any) {
        console.error('[ANNOUNCEMENT] Gagal memuat:', error);

        if (active) {
          Alert.alert('Gagal Memuat', error.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [user?.id]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹  Kembali</Text>
        </Pressable>

        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.heading}>Informasi Terbaru</Text>
        <Text style={styles.subtitle}>
          Pengumuman dan informasi dari administrator.
        </Text>

        {loading && <ActivityIndicator color="#5790FF" />}

        {!loading && items.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.tag}>PENGUMUMAN</Text>
              <Text style={styles.date}>
                {new Date(item.created_at).toLocaleDateString('id-ID')}
              </Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.message}>{item.content}</Text>
          </View>
        ))}

        {!loading && items.length === 0 && (
          <Text style={styles.empty}>
            Belum ada pengumuman dari Admin.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { padding: 22, paddingBottom: 40 },
  back: {
    color: '#60A5FA',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 25,
  },
  brand: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
  },
  heading: {
    color: '#F8FAFC',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 12,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 7,
    marginBottom: 23,
  },
  card: {
    backgroundColor: '#172338',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tag: { color: '#60A5FA', fontSize: 10, fontWeight: '900' },
  date: { color: '#64748B', fontSize: 10 },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 16,
  },
  message: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },
  empty: {
    color: '#94A3B8',
    textAlign: 'center',
    padding: 25,
  },
});
