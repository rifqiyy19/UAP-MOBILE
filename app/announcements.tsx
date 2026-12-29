import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable,
  StyleSheet, Alert, StatusBar, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

type Announcement = {
  id: string;
  title: string;
  content: string;
  created_at: string;
};

export default function Announcements() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  async function loadData() {
    const { data, error } = await supabase
      .from('announcements')
      .select('id, title, content, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Gagal', error.message);
    } else {
      setItems(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addAnnouncement() {
    if (!title.trim() || !message.trim()) {
      Alert.alert('Perhatian', 'Judul dan isi pengumuman wajib diisi.');
      return;
    }

    if (publishing) return;
    setPublishing(true);

    const { error } = await supabase.from('announcements').insert({
      title: title.trim(),
      content: message.trim(),
      is_published: true,
    });

    setPublishing(false);

    if (error) {
      Alert.alert('Gagal Menerbitkan', error.message);
      return;
    }

    setTitle('');
    setMessage('');
    Alert.alert('Berhasil', 'Pengumuman berhasil diterbitkan.');
    loadData();
  }

  function deleteAnnouncement(id: string) {
    Alert.alert('Hapus Pengumuman', 'Yakin ingin menghapus pengumuman ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase
            .from('announcements')
            .delete()
            .eq('id', id);

          if (error) {
            Alert.alert('Gagal', error.message);
          } else {
            loadData();
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹  Kembali</Text>
        </Pressable>

        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.heading}>Pengumuman</Text>
        <Text style={styles.subtitle}>Kelola informasi dan pemberitahuan onboarding.</Text>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Buat Pengumuman Baru</Text>
          <Text style={styles.label}>Judul Pengumuman</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan judul..."
            placeholderTextColor="#718096"
            value={title}
            onChangeText={setTitle}
          />
          <Text style={styles.label}>Isi Pengumuman</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Tulis informasi untuk pengguna..."
            placeholderTextColor="#718096"
            value={message}
            onChangeText={setMessage}
            multiline
            textAlignVertical="top"
          />
          <Pressable
            style={[styles.publishButton, publishing && styles.disabledButton]}
            onPress={addAnnouncement}
            disabled={publishing}
          >
            <Text style={styles.publishText}>
              {publishing ? 'Menerbitkan...' : '+ Terbitkan Pengumuman'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Daftar Pengumuman ({items.length})</Text>

        {loading && <ActivityIndicator color="#5790FF" />}

        {!loading && items.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.tag}>INFORMASI</Text>
              <Text style={styles.date}>
                {new Date(item.created_at).toLocaleDateString('id-ID')}
              </Text>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMessage}>{item.content}</Text>
            <Pressable onPress={() => deleteAnnouncement(item.id)}>
              <Text style={styles.delete}>Hapus Pengumuman</Text>
            </Pressable>
          </View>
        ))}

        {!loading && items.length === 0 && (
          <Text style={styles.empty}>Belum ada pengumuman.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { padding: 22, paddingBottom: 40 },
  back: { color: '#60A5FA', fontSize: 15, fontWeight: '800', marginBottom: 25 },
  brand: { color: '#60A5FA', fontSize: 13, fontWeight: '900', letterSpacing: 2 },
  heading: { color: '#F8FAFC', fontSize: 28, fontWeight: '900', marginTop: 12 },
  subtitle: { color: '#94A3B8', fontSize: 13, marginTop: 7, marginBottom: 23 },
  form: { backgroundColor: '#172338', borderRadius: 18, padding: 17 },
  formTitle: { color: '#F8FAFC', fontSize: 17, fontWeight: '900', marginBottom: 17 },
  label: { color: '#CBD5E1', fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { backgroundColor: '#0B1120', color: '#FFFFFF', borderRadius: 11, padding: 13, marginBottom: 15 },
  textArea: { height: 105 },
  publishButton: { backgroundColor: '#3978F6', padding: 15, borderRadius: 12, alignItems: 'center' },
  disabledButton: { opacity: 0.6 },
  publishText: { color: '#FFFFFF', fontWeight: '900' },
  sectionTitle: { color: '#F8FAFC', fontSize: 18, fontWeight: '900', marginTop: 27, marginBottom: 14 },
  card: { backgroundColor: '#172338', borderRadius: 16, padding: 17, marginBottom: 13 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { color: '#FBBF24', fontSize: 10, fontWeight: '900' },
  date: { color: '#64748B', fontSize: 10 },
  cardTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '900', marginTop: 15 },
  cardMessage: { color: '#94A3B8', fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 15 },
  delete: { color: '#F87171', fontSize: 12, fontWeight: '800' },
  empty: { color: '#94A3B8', textAlign: 'center', padding: 25 },
});

