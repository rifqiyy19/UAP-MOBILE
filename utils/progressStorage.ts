import AsyncStorage from '@react-native-async-storage/async-storage';

export type OnboardingTask = {
  id: number;
  title: string;
  done: boolean;
};

const PROGRESS_KEY = '@onboarding_user_progress';

const defaultTasks: OnboardingTask[] = [
  { id: 1, title: 'Mengenal aplikasi ONBOARDING', done: true },
  { id: 2, title: 'Mempelajari panduan penggunaan', done: false },
  { id: 3, title: 'Melengkapi profil pengguna', done: false },
];

export async function getOnboardingTasks(): Promise<OnboardingTask[]> {
  try {
    const saved = await AsyncStorage.getItem(PROGRESS_KEY);
    return saved ? JSON.parse(saved) as OnboardingTask[] : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

export async function saveOnboardingTasks(
  tasks: OnboardingTask[]
): Promise<void> {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(tasks));
}
