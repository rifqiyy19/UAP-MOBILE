import AsyncStorage from '@react-native-async-storage/async-storage';

export type Announcement = {
  id: number;
  title: string;
  message: string;
  date: string;
};

const STORAGE_KEY = '@onboarding_announcements';

const defaultAnnouncements: Announcement[] = [
  {
    id: 1,
    title: 'Selamat Datang!',
    message: 'Selamat bergabung di aplikasi ONBOARDING. Mari mulai perjalanan onboarding Anda.',
    date: 'Pengumuman awal',
  },
  {
    id: 2,
    title: 'Lengkapi Profil',
    message: 'Jangan lupa melengkapi profil agar proses onboarding berjalan lancar.',
    date: 'Informasi pengguna',
  },
];

export async function getAnnouncements(): Promise<Announcement[]> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);

    if (stored !== null) {
      return JSON.parse(stored) as Announcement[];
    }

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(defaultAnnouncements)
    );

    return defaultAnnouncements;
  } catch (error) {
    console.error('Gagal membaca pengumuman:', error);
    return defaultAnnouncements;
  }
}

export async function saveAnnouncements(
  announcements: Announcement[]
): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(announcements)
  );
}
