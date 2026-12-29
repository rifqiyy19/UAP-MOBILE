import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password.trim()) {
      Alert.alert('Perhatian', 'Email dan password wajib diisi.');
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      Alert.alert('Login Gagal', error.message);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      Alert.alert('Login Gagal', 'Data profil pengguna tidak ditemukan.');
      return;
    }



    if (profile.role === 'admin') {
      router.replace('/admin-dashboard');
    } else {
      router.replace('/user-dashboard');
    }
  }
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>O.</Text>
        </View>
        <Text style={styles.brand}>ONBOARDING</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.eyebrow}>WELCOME BACK</Text>
        <Text style={styles.title}>Sign In</Text>
        <Text style={styles.description}>
          Masuk ke akunmu untuk melanjutkan perjalanan onboarding.
        </Text>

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
            placeholder="Masukkan password"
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

        <Pressable style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
          <Text style={styles.arrow}>?</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/register')}
          style={styles.registerContainer}
        >
          <Text style={styles.registerText}>
            Belum punya akun?{' '}
            <Text style={styles.registerLink}>Register</Text>
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        YOUR EXPERIENCE. YOUR JOURNEY.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1120',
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
    width: '100%',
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
    marginBottom: 35,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: 18,
  },
  input: {
    height: 55,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#263650',
    backgroundColor: '#111D32',
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 14,
  },
  passwordContainer: {
    height: 55,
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
  loginButton: {
    height: 58,
    borderRadius: 16,
    backgroundColor: '#3978F6',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 30,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 22,
  },
  registerContainer: {
    marginTop: 25,
    alignItems: 'center',
  },
  registerText: {
    color: '#A0AEC0',
    fontSize: 14,
  },
  registerLink: {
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





