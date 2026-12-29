import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

type Material = {
  id: string;
  title: string;
  category: string;
  description: string;
};

export default function MaterialsScreen() {
  const router = useRouter();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadMaterials() {
    setLoading(true);
    const { data, error } = await supabase
      .from('materials')
      .select('id, title, category, description')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Gagal Memuat Materi', error.message);
    } else {
      setMaterials((data ?? []) as Material[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  function resetForm() {
    setTitle('');
    setCategory('');
    setDescription('');
    setEditingId(null);
  }

  async function saveMaterial() {
    if (!title.trim() || !category.trim() || !description.trim()) {
      Alert.alert('Perhatian', 'Semua kolom wajib diisi.');
      return;
    }

    setSaving(true);

    const payload = {
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      content: description.trim(),
    };

    const result = editingId
      ? await supabase.from('materials').update(payload).eq('id', editingId)
      : await supabase.from('materials').insert(payload);

    setSaving(false);

    if (result.error) {
      Alert.alert('Gagal', result.error.message);
      return;
    }

    Alert.alert(
      'Berhasil',
      editingId ? 'Materi berhasil diperbarui.' : 'Materi berhasil ditambahkan.'
    );

    resetForm();
    loadMaterials();
  }

  function editMaterial(item: Material) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDescription(item.description ?? '');
  }

  function deleteMaterial(id: string) {
    Alert.alert('Hapus Materi', 'Yakin ingin menghapus materi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('materials').delete().eq('id', id);

          if (error) {
            Alert.alert('Gagal Menghapus', error.message);
            return;
          }

          if (editingId === id) resetForm();
          loadMaterials();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>‹  Kembali ke Dashboard</Text>
        </Pressable>

        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.subtitle}>ADMIN MANAGEMENT</Text>

        <Text style={styles.heading}>Manajemen Materi</Text>
        <Text style={styles.description}>
          Kelola materi dan panduan onboarding yang akan dipelajari oleh pengguna.
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Text style={styles.summaryEmoji}>??</Text>
          </View>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryLabel}>TOTAL MATERI</Text>
            <Text style={styles.summaryNumber}>{materials.length}</Text>
          </View>
          <Text style={styles.summaryCaption}>Materi tersedia</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>
              {editingId ? 'Edit Materi' : 'Tambah Materi Baru'}
            </Text>
            <Text style={styles.formSubtitle}>
              {editingId ? 'Perbarui informasi materi.' : 'Lengkapi informasi materi di bawah.'}
            </Text>
          </View>

          <Text style={styles.label}>Judul Materi</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan judul materi"
            placeholderTextColor="#718096"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Kategori</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Dasar, Panduan, Aktivitas"
            placeholderTextColor="#718096"
            value={category}
            onChangeText={setCategory}
          />

          <Text style={styles.label}>Deskripsi Materi</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Tuliskan penjelasan materi..."
            placeholderTextColor="#718096"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />

          <Pressable
            style={[styles.saveButton, saving && styles.disabledButton]}
            onPress={saveMaterial}
            disabled={saving}
          >
            <Text style={styles.saveText}>
              {saving
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : '+ Tambahkan Materi'}
            </Text>
          </Pressable>

          {editingId && (
            <Pressable style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.cancelText}>Batalkan Edit</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.listHeader}>
          <View>
            <Text style={styles.sectionTitle}>Daftar Materi</Text>
            <Text style={styles.listSubtitle}>
              Materi yang telah ditambahkan.
            </Text>
          </View>
          <Text style={styles.count}>{materials.length} Materi</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#5790FF" size="large" style={styles.loader} />
        ) : (
          materials.map((item, index) => (
            <View key={item.id} style={styles.materialCard}>
              <View style={styles.materialTop}>
                <Text style={styles.materialNumber}>
                  MATERI {String(index + 1).padStart(2, '0')}
                </Text>
                <Text style={styles.category}>{item.category}</Text>
              </View>

              <Text style={styles.materialTitle}>{item.title}</Text>
              <Text style={styles.materialDescription}>
                {item.description}
              </Text>

              <View style={styles.actions}>
                <Pressable
                  style={styles.editButton}
                  onPress={() => editMaterial(item)}
                >
                  <Text style={styles.editText}>?  Edit Materi</Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => deleteMaterial(item.id)}
                >
                  <Text style={styles.deleteText}>Hapus</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}

        {!loading && materials.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>??</Text>
            <Text style={styles.emptyTitle}>Belum Ada Materi</Text>
            <Text style={styles.empty}>
              Tambahkan materi pertama menggunakan formulir di atas.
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
  backButton: {
    marginBottom: 25,
    alignSelf: 'flex-start',
    paddingVertical: 5,
  },
  backText: {
    color: '#5790FF',
    fontSize: 13,
    fontWeight: '700',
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
  heading: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 30,
  },
  description: {
    color: '#A0AEC0',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 22,
  },
  summaryCard: {
    backgroundColor: '#172B50',
    borderRadius: 16,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  summaryIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#24477D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryEmoji: { fontSize: 22 },
  summaryContent: { marginLeft: 13 },
  summaryLabel: {
    color: '#8BAEFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 3,
  },
  summaryCaption: {
    color: '#A0AEC0',
    fontSize: 11,
    marginLeft: 'auto',
  },
  form: {
    backgroundColor: '#172B50',
    borderRadius: 18,
    padding: 18,
  },
  formHeader: { marginBottom: 8 },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  formSubtitle: {
    color: '#A0AEC0',
    fontSize: 11,
    marginTop: 5,
  },
  label: {
    color: '#DCE6F5',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#304568',
    borderRadius: 11,
    paddingHorizontal: 13,
    height: 48,
    color: '#FFFFFF',
    fontSize: 13,
  },
  textArea: {
    height: 100,
    paddingTop: 13,
  },
  saveButton: {
    backgroundColor: '#3978F6',
    height: 49,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  disabledButton: { opacity: 0.6 },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  cancelButton: {
    alignItems: 'center',
    padding: 12,
  },
  cancelText: {
    color: '#A0AEC0',
    fontWeight: '700',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  listSubtitle: {
    color: '#718096',
    fontSize: 11,
    marginTop: 4,
  },
  count: {
    color: '#8BAEFF',
    fontSize: 12,
    fontWeight: '700',
  },
  loader: { marginTop: 25 },
  materialCard: {
    backgroundColor: '#111D32',
    borderWidth: 1,
    borderColor: '#263650',
    borderRadius: 16,
    padding: 16,
    marginBottom: 13,
  },
  materialTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  materialNumber: {
    color: '#8BAEFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  category: {
    color: '#A0AEC0',
    fontSize: 10,
    backgroundColor: '#263650',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  materialTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 15,
  },
  materialDescription: {
    color: '#A0AEC0',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 17,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#24477D',
    padding: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  editText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#482B3A',
    padding: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteText: {
    color: '#FF9EAD',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#111D32',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#263650',
    padding: 25,
    alignItems: 'center',
  },
  emptyIcon: { fontSize: 30 },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 12,
  },
  empty: {
    color: '#A0AEC0',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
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

