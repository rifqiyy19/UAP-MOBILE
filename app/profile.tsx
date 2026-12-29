import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  StyleSheet, StatusBar, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState({
    name: '', email: '', phone: '', institution: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        router.replace('/login');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('full_name,email,phone,institution')
        .eq('id', auth.user.id)
        .single();

      if (error) throw error;

      setProfile({
        name: data.full_name || '',
        email: data.email || auth.user.email || '',
        phone: data.phone || '',
        institution: data.institution || '',
      });
    } catch (error) {
      Alert.alert('Gagal', error instanceof Error ? error.message : 'Gagal memuat profil.');
    } finally {
      setLoading(false);
    }
  }

  function updateField(field: keyof typeof profile, value: string) {
    setProfile(current => ({ ...current, [field]: value }));
  }

  async function handleSave() {
    if (!profile.name.trim() || !profile.email.trim()) {
      Alert.alert('Perhatian', 'Nama dan email wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error('Sesi login tidak ditemukan.');

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profile.name.trim(),
          phone: profile.phone.trim(),
          institution: profile.institution.trim(),
        })
        .eq('id', auth.user.id);

      if (error) throw error;

      Alert.alert('Berhasil', 'Profil berhasil diperbarui.');
    } catch (error) {
      Alert.alert('Gagal', error instanceof Error ? error.message : 'Profil gagal disimpan.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    Alert.alert('Keluar dari Akun', 'Apakah kamu yakin ingin logout?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.auth.signOut();
          if (error) {
            Alert.alert('Gagal', error.message);
            return;
          }
          router.replace('/login');
        }
      }
    ]);
  }

  const initial = profile.name.trim().charAt(0).toUpperCase() || 'U';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Kembali</Text>
        </Pressable>

        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.heading}>Profil Saya</Text>
        <Text style={styles.description}>Kelola informasi akun Anda.</Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.avatarName}>{profile.name || 'Pengguna'}</Text>

        <Text style={styles.label}>Nama Lengkap</Text>
        <TextInput style={styles.input} placeholder="Nama lengkap"
          placeholderTextColor="#718096" value={profile.name}
          onChangeText={v => updateField('name', v)} />

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={profile.email} editable={false}
          placeholderTextColor="#718096" />

        <Text style={styles.label}>Nomor Telepon</Text>
        <TextInput style={styles.input} placeholder="Nomor telepon"
          placeholderTextColor="#718096" keyboardType="phone-pad"
          value={profile.phone} onChangeText={v => updateField('phone', v)} />

        <Text style={styles.label}>Institusi / Universitas</Text>
        <TextInput style={styles.input} placeholder="Institusi"
          placeholderTextColor="#718096" value={profile.institution}
          onChangeText={v => updateField('institution', v)} />

        <Pressable style={[styles.saveButton, (loading || saving) && { opacity: 0.5 }]}
          onPress={handleSave} disabled={loading || saving}>
          <Text style={styles.saveText}>{saving ? 'Menyimpan...' : 'Simpan Profil'}</Text>
        </Pressable>

        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar dari Akun</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120', paddingHorizontal: 24, paddingTop: 55 },
  back: { color: '#5790FF', fontSize: 16, fontWeight: '700', marginBottom: 30 },
  brand: { color: '#5790FF', fontSize: 13, fontWeight: '800', letterSpacing: 3 },
  heading: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginTop: 12 },
  description: { color: '#A0AEC0', fontSize: 14, marginTop: 8, marginBottom: 25 },
  avatar: { width: 85, height: 85, borderRadius: 28, backgroundColor: '#3978F6', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 10 },
  avatarText: { color: '#FFFFFF', fontSize: 34, fontWeight: '800' },
  avatarName: { color: '#FFFFFF', textAlign: 'center', fontSize: 16, fontWeight: '800', marginBottom: 18 },
  label: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginBottom: 9, marginTop: 17 },
  input: { backgroundColor: '#172338', borderWidth: 1, borderColor: '#26364F', borderRadius: 13, padding: 15, color: '#FFFFFF', fontSize: 14 },
  saveButton: { backgroundColor: '#3978F6', borderRadius: 13, padding: 17, alignItems: 'center', marginTop: 30 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  logoutButton: { backgroundColor: '#3B1D2A', borderRadius: 13, padding: 17, alignItems: 'center', marginTop: 14, marginBottom: 35 },
  logoutText: { color: '#FCA5A5', fontSize: 15, fontWeight: '800' },
});

