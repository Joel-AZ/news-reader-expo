import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';
import { AppProviders } from '@/providers/AppProviders';
import { useAuthStore } from '@/stores/auth';

const RootLayout = () => {
  return (
    <AppProviders>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
      <AuthGate />
    </AppProviders>
  );
};

export default RootLayout;

const AuthGate = () => {
  const router = useRouter();
  const segments = useSegments();
  const navState = useRootNavigationState();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const navigatorReady = !!navState?.key;

  useEffect(() => {
    if (!hasHydrated || !navigatorReady) return;

    const id = setTimeout(() => {
      const inAuthGroup = segments[0] === 'auth';
      if (!isAuthenticated && !inAuthGroup) {
        router.replace('/auth/login');
      } else if (isAuthenticated && inAuthGroup) {
        router.replace('/');
      }
    }, 0);

    return () => clearTimeout(id);
  }, [hasHydrated, navigatorReady, isAuthenticated, segments, router]);

  if (hasHydrated) return null;

  return (
    <View style={styles.splash} pointerEvents="auto">
      <ActivityIndicator color={colors.primary} />
    </View>
  );
};

const styles = StyleSheet.create({
  splash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
