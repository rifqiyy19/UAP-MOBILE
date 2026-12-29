import { useFonts } from 'expo-font';
import {
  DefaultTheme,
  Stack,
  ThemeProvider,
  useRouter,
  useSegments,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '../contexts/AuthContext';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { user, profile, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const currentRoute = segments[0] as string | undefined;

  useEffect(() => {
    if (loading) return;

    const publicRoutes = [
      '(tabs)',
      'onboarding',
      'login',
      'register',
    ];

    const adminRoutes = [
      'admin-dashboard',
      'users',
      'materials',
      'progress',
      'announcements',
   ];

    const userRoutes = [
      'user-dashboard',
      'user-announcements',
      'device-access',
    ];

    if (!user) {
      if (!publicRoutes.includes(currentRoute ?? '')) {
        router.replace('/login');
      }
      return;
    }

    if (!profile) {
      router.replace('/login');
      return;
    }


    if (
      adminRoutes.includes(currentRoute ?? '') &&
      profile.role !== 'admin'
    ) {
      router.replace('/user-dashboard');
      return;
    }

    if (
      userRoutes.includes(currentRoute ?? '') &&
      profile.role !== 'user'
    ) {
      router.replace('/admin-dashboard');
    }
  }, [user, profile, loading, currentRoute, router]);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="user-dashboard" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="admin-dashboard" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="materials" options={{ headerShown: false }} />
      <Stack.Screen name="users" options={{ headerShown: false }} />
      <Stack.Screen name="progress" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      <Stack.Screen name="announcements" options={{ headerShown: false }} />
      <Stack.Screen name="user-announcements" options={{ headerShown: false }} />
      <Stack.Screen name="device-access" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <AuthProvider>
      <ThemeProvider value={DefaultTheme}>
        <RootNavigator />
      </ThemeProvider>
    </AuthProvider>
  );
}









