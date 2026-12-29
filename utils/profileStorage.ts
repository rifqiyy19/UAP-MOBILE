import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
  institution: string;
};

const PROFILE_KEY = '@onboarding_user_profile';

const defaultProfile: UserProfile = {
  name: 'User',
  email: 'user@onboarding.com',
  phone: '',
  institution: '',
};

export async function getProfile(): Promise<UserProfile> {
  try {
    const saved = await AsyncStorage.getItem(PROFILE_KEY);
    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
