import { useEffect, useMemo, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable,
  StyleSheet, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'User';
};

export default function UsersScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadUsers() {
    setLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Gagal Memuat Pengguna', error.message);
    } else {
      setUsers((data ?? []).map(item => ({
        id: item.id,
        name: item.full_name || 'Tanpa Nama',
        email: item.email || '-',
        role: item.role === 'admin' ? 'Admin' : 'User',
      })));
    }

    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return users.filter(user =>
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword)
    );
  }, [users, search]);

  const adminCount = users.filter(user => user.role === 'Admin').length;

  function resetForm() {
    setName('');
    setEditingId(null);
  }

  function editUser(user: User) {
    setEditingId(user.id);
    setName(user.name === 'Tanpa Nama' ? '' : user.name);
  }

  async function saveUser() {
    if (!editingId) {
      Alert.alert('Pilih Pengguna', 'Pilih pengguna yang ingin diedit terlebih dahulu.');
      return;
    }

    if (!name.trim()) {
      Alert.alert('Perhatian', 'Nama wajib diisi.');
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: name.trim() })
      .eq('id', editingId);

    setSaving(false);

    if (error) {
      Alert.alert('Gagal', error.message);
    } else {
      Alert.alert('Berhasil', 'Nama pengguna berhasil diperbarui.');
      resetForm();
      loadUsers();
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>‹  Kembali ke Dashboard</Text>
        </Pressable>

        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.eyebrow}>ADMIN CONTROL CENTER</Text>
        <Text style={styles.heading}>Manajemen Pengguna</Text>
        <Text style={styles.description}>
          Kelola informasi akun pengguna yang terdaftar di platform.
        </Text>

        <View style={styles.stats}>
          <View style={[styles.statCard, { backgroundColor: '#193B70' }]}>
            <Text style={styles.statIcon}>{'\u{1F465}'}</Text>
            <Text style={styles.statNumber}>{users.length}</Text>
            <Text style={styles.statLabel}>Total Pengguna</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#15534F' }]}>
            <Text style={styles.statIcon}>{'\u{1F451}'}</Text>
            <Text style={styles.statNumber}>{adminCount}</Text>
            <Text style={styles.statLabel}>Administrator</Text>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Edit Informasi Pengguna</Text>
          <Text style={styles.formDescription}>
            Pilih pengguna dari daftar untuk mengubah nama lengkapnya.
          </Text>

          <Text style={styles.label}>Nama Lengkap</Text>

          <TextInput
            style={[
              styles.input,
              !editingId && styles.inputDisabled,
            ]}
            placeholder="Pilih pengguna dari daftar"
            placeholderTextColor="#8292AA"
            value={name}
            onChangeText={setName}
            editable={editingId !== null && !saving}
          />

          {editingId !== null && (
            <Text style={styles.helper}>
              Sedang mengedit nama pengguna.
            </Text>
          )}

          <Pressable
            style={[
              styles.primaryButton,
              (!editingId || saving) && styles.disabledButton,
            ]}
            onPress={saveUser}
            disabled={!editingId || saving}
          >
            <Text style={styles.primaryText}>
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Text>
          </Pressable>

          {editingId !== null && (
            <Pressable style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.cancelText}>Batal Edit</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Daftar Pengguna ({users.length})
        </Text>

        <TextInput
          style={styles.search}
          placeholder="Cari nama atau email..."
          placeholderTextColor="#8292AA"
          value={search}
          onChangeText={setSearch}
        />

        {loading && (
          <ActivityIndicator
            color="#5790FF"
            size="large"
            style={styles.loader}
          />
        )}

        {!loading && filteredUsers.map(user => (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userTop}>
              <View style={[
                styles.avatar,
                user.role === 'Admin' && styles.adminAvatar,
              ]}>
                <Text style={styles.avatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>

              <View style={styles.status}>
                <Text style={styles.statusText}>TERDAFTAR</Text>
              </View>
            </View>

            <View style={styles.userBottom}>
              <View style={[
                styles.roleBadge,
                user.role === 'Admin' && styles.adminRoleBadge,
              ]}>
                <Text style={[
                  styles.role,
                  user.role === 'Admin' && styles.adminRole,
                ]}>
                  {user.role === 'Admin'
                    ? 'Administrator'
                    : 'Pengguna'}
                </Text>
              </View>

              <Pressable
                style={[
                  styles.editButton,
                  editingId === user.id && styles.selectedButton,
                ]}
                onPress={() => editUser(user)}
              >
                <Text style={styles.actionText}>
                  {editingId === user.id ? 'Sedang Diedit' : 'Edit Nama'}
                </Text>
              </Pressable>
            </View>
          </View>
        ))}

        {!loading && filteredUsers.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>{'\u{1F50D}'}</Text>
            <Text style={styles.emptyTitle}>
              {search ? 'Pengguna Tidak Ditemukan' : 'Belum Ada Pengguna'}
            </Text>
            <Text style={styles.empty}>
              {search
                ? 'Coba gunakan kata kunci pencarian lainnya.'
                : 'Akun yang terdaftar akan muncul di sini.'}
            </Text>
          </View>
        )}

        <Text style={styles.footer}>YOUR EXPERIENCE. YOUR JOURNEY.</Text>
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
  back: { marginBottom: 25 },
  backText: { color: '#65A2FF', fontWeight: '700', fontSize: 13 },
  brand: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  eyebrow: {
    color: '#65A2FF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 6,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    marginTop: 28,
  },
  description: {
    color: '#A0AEC0',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 22,
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 17,
    borderRadius: 17,
  },
  statIcon: { fontSize: 21, color: '#FFFFFF' },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
    marginTop: 10,
  },
  statLabel: {
    color: '#D4E3F7',
    fontSize: 11,
    marginTop: 4,
  },
  form: {
    backgroundColor: '#172B50',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#29466E',
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  formDescription: {
    color: '#A0AEC0',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
  label: {
    color: '#DCE6F5',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 15,
    marginBottom: 7,
  },
  input: {
    height: 47,
    backgroundColor: '#0B1120',
    borderColor: '#385579',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 13,
    color: '#FFFFFF',
    fontSize: 13,
  },
  inputDisabled: {
    opacity: 0.65,
    borderColor: '#304568',
  },
  helper: {
    color: '#83B5FF',
    fontSize: 11,
    marginTop: 9,
  },
  primaryButton: {
    backgroundColor: '#3978F6',
    padding: 14,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 17,
  },
  disabledButton: {
    opacity: 0.4,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: '#B8C5D8',
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
    marginTop: 28,
    marginBottom: 13,
  },
  search: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#17243A',
    borderWidth: 1,
    borderColor: '#304568',
    paddingHorizontal: 14,
    color: '#FFFFFF',
    marginBottom: 15,
  },
  loader: { marginVertical: 25 },
  userCard: {
    backgroundColor: '#111D32',
    borderWidth: 1,
    borderColor: '#2A3D59',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
  },
  userTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#3978F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminAvatar: { backgroundColor: '#98702E' },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 17,
  },
  userInfo: { flex: 1, marginLeft: 11 },
  userName: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  userEmail: {
    color: '#9AAAC0',
    fontSize: 10,
    marginTop: 4,
  },
  status: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#174D42',
  },
  statusText: {
    color: '#65E6B7',
    fontSize: 10,
    fontWeight: '800',
  },
  userBottom: {
    borderTopWidth: 1,
    borderTopColor: '#293A53',
    marginTop: 14,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleBadge: {
    backgroundColor: '#1C3454',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  adminRoleBadge: { backgroundColor: '#49391F' },
  role: {
    color: '#A9C7F5',
    fontSize: 11,
    fontWeight: '700',
  },
  adminRole: { color: '#F5C879' },
  editButton: {
    backgroundColor: '#24477D',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  selectedButton: { backgroundColor: '#15534F' },
  actionText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 25,
    backgroundColor: '#111D32',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#293A53',
  },
  emptyIcon: { fontSize: 25, marginBottom: 10 },
  emptyTitle: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  empty: {
    color: '#A0AEC0',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 7,
    lineHeight: 18,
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
