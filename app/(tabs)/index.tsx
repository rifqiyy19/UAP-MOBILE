import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.top}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>O.</Text>
        </View>
        <Text style={styles.brand}>ONBOARDING</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.circle}>
          <Text style={styles.emoji}>🚀</Text>
        </View>

        <Text style={styles.eyebrow}>YOUR JOURNEY STARTS HERE</Text>

        <Text style={styles.title}>
          Start Something{'\n'}
          <Text style={styles.highlight}>Amazing.</Text>
        </Text>

        <Text style={styles.description}>
          Everything you need to get started, learn new things,
          and make your journey more meaningful.
        </Text>
      </View>

      <View style={styles.bottom}>
        <Pressable
          style={styles.button}
          onPress={() => router.push('/onboarding')}
        >
          <Text style={styles.buttonText}>Get Started</Text>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        <Text style={styles.footer}>
          YOUR EXPERIENCE. YOUR JOURNEY.
        </Text>
      </View>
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
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#3978F6',
    alignItems: 'center',
    justifyContent: 'center',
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
  hero: {
    alignItems: 'flex-start',
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 32,
    backgroundColor: '#172B50',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 38,
  },
  emoji: {
    fontSize: 48,
  },
  eyebrow: {
    color: '#6D9BFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 18,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 43,
    fontWeight: '800',
    lineHeight: 52,
    letterSpacing: -1.5,
  },
  highlight: {
    color: '#5790FF',
  },
  description: {
    color: '#A0AEC0',
    fontSize: 15,
    lineHeight: 25,
    marginTop: 20,
    maxWidth: 310,
  },
  bottom: {
    gap: 24,
  },
  button: {
    height: 60,
    borderRadius: 18,
    backgroundColor: '#3978F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 22,
  },
  footer: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },
});

