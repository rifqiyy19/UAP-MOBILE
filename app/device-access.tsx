import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Device from 'expo-device';
import { useRouter } from 'expo-router';

export default function DeviceAccessScreen() {
  const router = useRouter();
  const [documentName, setDocumentName] = useState('');

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setDocumentName(result.assets[0].name);
        Alert.alert('Berhasil', 'Dokumen berhasil dipilih.');
      }
    } catch {
      Alert.alert('Gagal', 'Tidak dapat memilih dokumen.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>‹ Kembali</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Device Access</Text>
      <Text style={styles.subtitle}>
        Akses perangkat untuk mendukung proses onboarding.
      </Text>

      <View style={styles.card}>
        <Text style={styles.heading}>Informasi Perangkat</Text>
        <Text style={styles.info}>Model: {Device.modelName || 'Tidak diketahui'}</Text>
        <Text style={styles.info}>OS: {Device.osName || 'Tidak diketahui'}</Text>
        <Text style={styles.info}>Versi: {Device.osVersion || 'Tidak diketahui'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Pemilihan Dokumen</Text>
        <Text style={styles.info}>
          Pilih dokumen dari penyimpanan perangkat.
        </Text>
        <TouchableOpacity style={styles.button} onPress={pickDocument}>
          <Text style={styles.buttonText}>Pilih Dokumen</Text>
        </TouchableOpacity>
        {documentName ? (
          <Text style={styles.selected}>Dokumen: {documentName}</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F5F7FB', padding: 24 },
  back: { color: '#2563EB', fontSize: 16, marginBottom: 24 },
  title: { fontSize: 27, fontWeight: 'bold', color: '#172554' },
  subtitle: { color: '#64748B', marginTop: 8, marginBottom: 24 },
  card: {
    backgroundColor: '#FFFFFF', padding: 20, borderRadius: 16,
    marginBottom: 18,
  },
  heading: { fontSize: 18, fontWeight: 'bold', marginBottom: 14, color: '#172554' },
  info: { fontSize: 14, color: '#475569', marginBottom: 9 },
  button: {
    backgroundColor: '#2563EB', padding: 14, borderRadius: 10,
    alignItems: 'center', marginTop: 12,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
  selected: { color: '#15803D', marginTop: 12 },
});
