import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';

const onboardingData = [
  {
    number: '01',
    emoji: '🚀',
    title: 'Welcome to\nONBOARDING',
    description:
      'Mulai perjalananmu dan temukan pengalaman baru bersama aplikasi ONBOARDING.',
  },
  {
    number: '02',
    emoji: '📚',
    title: 'Learn Something\nNew',
    description:
      'Pelajari setiap panduan dan ikuti tahapan onboarding dengan mudah.',
  },
  {
    number: '03',
    emoji: '✨',
    title: 'Ready to\nGet Started?',
    description:
      'Selesaikan proses pengenalan dan nikmati pengalaman menggunakan aplikasi.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(0);

  const currentData = onboardingData[currentPage];
  const isLastPage = currentPage === onboardingData.length - 1;

  function handleNext() {
    if (isLastPage) {
      router.replace('/login');
      return;
    }

    setCurrentPage((previous) => previous + 1);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.brand}>ONBOARDING</Text>
        <Text style={styles.pageNumber}>
          {currentData.number} / 03
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.illustration}>
          <Text style={styles.emoji}>{currentData.emoji}</Text>
        </View>

        <Text style={styles.title}>{currentData.title}</Text>

        <Text style={styles.description}>
          {currentData.description}
        </Text>

        <View style={styles.indicators}>
          {onboardingData.map((item, index) => (
            <View
              key={item.number}
              style={[
                styles.dot,
                currentPage === index && styles.activeDot,
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={() => router.replace('/login')}
          style={styles.skipButton}
        >
          <Text style={styles.skipText}>
            {isLastPage ? '' : 'Skip'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleNext}
          style={styles.nextButton}
        >
          <Text style={styles.nextText}>
            {isLastPage ? 'Finish' : 'Next'}
          </Text>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 3,
  },
  pageNumber: {
    color: '#6D9BFF',
    fontSize: 13,
    fontWeight: '700',
  },
  content: {
    alignItems: 'center',
  },
  illustration: {
    width: 180,
    height: 180,
    borderRadius: 55,
    backgroundColor: '#172B50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 45,
  },
  emoji: {
    fontSize: 85,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 43,
  },
  description: {
    color: '#A0AEC0',
    fontSize: 15,
    lineHeight: 25,
    textAlign: 'center',
    marginTop: 18,
    maxWidth: 310,
  },
  indicators: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 38,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 10,
    backgroundColor: '#34445F',
  },
  activeDot: {
    width: 27,
    backgroundColor: '#5790FF',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skipButton: {
    padding: 12,
  },
  skipText: {
    color: '#A0AEC0',
    fontSize: 15,
    fontWeight: '600',
  },
  nextButton: {
    backgroundColor: '#3978F6',
    height: 56,
    minWidth: 140,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  nextText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 22,
  },
});


