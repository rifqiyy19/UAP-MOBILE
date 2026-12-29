import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  StatusBar,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleRegister() {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      Alert.alert('Perhatian', 'Semua kolom wajib diisi.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert('Perhatian', 'Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Perhatian', 'Password minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Perhatian', 'Konfirmasi password tidak cocok.');
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
        },
      },
    });

    if (error) {
      Alert.alert('Pendaftaran Gagal', error.message);
      return;
    }

    if (data.session) {
      Alert.alert(
        'Pendaftaran Berhasil',
        'Akun berhasil dibuat. Silakan login.',
        [{ text: 'Ke Login', onPress: () => router.replace('/login') }]
      );
    } else {
      Alert.alert(
        'Pendaftaran Berhasil',
        'Silakan periksa email untuk melakukan konfirmasi akun sebelum login.',
        [{ text: 'Ke Login', onPress: () => router.replace('/login') }]
      );
    }
  }
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>O.</Text>
        </View>
        <Text style={styles.brand}>ONBOARDING</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.eyebrow}>CREATE YOUR ACCOUNT</Text>
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.description}>
          Buat akun baru dan mulai perjalanan onboarding-mu.
        </Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan nama lengkap"
          placeholderTextColor="#64748B"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan email"
          placeholderTextColor="#64748B"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Minimal 6 karakter"
            placeholderTextColor="#64748B"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />

          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Text style={styles.showText}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Confirm Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Ulangi password"
          placeholderTextColor="#64748B"
          secureTextEntry={!showPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <Pressable style={styles.registerButton} onPress={handleRegister}>
          <Text style={styles.registerButtonText}>Create Account</Text>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace('/login')}
          style={styles.loginLinkContainer}
        >
          <Text style={styles.loginText}>
            Sudah punya akun?{' '}
            <Text style={styles.loginLink}>Login</Text>
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        YOUR EXPERIENCE. YOUR JOURNEY.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#0B1120',
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 65,
    paddingBottom: 35,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#3978F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 3,
  },
  content: {
    marginTop: 45,
    marginBottom: 35,
  },
  eyebrow: {
    color: '#6D9BFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
  },
  description: {
    color: '#A0AEC0',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 10,
    marginBottom: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 16,
  },
  input: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#263650',
    backgroundColor: '#111D32',
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 14,
  },
  passwordContainer: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#263650',
    backgroundColor: '#111D32',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  passwordInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  showText: {
    color: '#5790FF',
    fontWeight: '700',
    padding: 5,
  },
  registerButton: {
    height: 58,
    borderRadius: 16,
    backgroundColor: '#3978F6',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 30,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 22,
  },
  loginLinkContainer: {
    marginTop: 25,
    alignItems: 'center',
  },
  loginText: {
    color: '#A0AEC0',
    fontSize: 14,
  },
  loginLink: {
    color: '#5790FF',
    fontWeight: '700',
  },
  footer: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },
});

