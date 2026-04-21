import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-reanimated';

// Initialize i18n
import '@/i18n';

import { Provider } from 'react-redux';
import { store } from '@/store';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import SplashScreen from '@/components/SplashScreen';

const HAS_LAUNCHED_KEY = 'hasLaunched';

/**
 * Navigation guard: protects tab routes from unauthenticated access.
 * ONLY active after splash finishes to prevent premature redirects.
 */
function NavigationGuard({
  children,
  splashDone,
}: {
  children: React.ReactNode;
  splashDone: boolean;
}) {
  const { isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while splash is showing — prevents onboarding flash
    if (!splashDone) return;

    const inProtectedGroup = segments[0] === '(tabs)';
    const inAuthScreens = segments[0] === 'login' || segments[0] === 'create-account';

    try {
      if (!isAuthenticated && inProtectedGroup) {
        router.replace('/login');
      } else if (isAuthenticated && inAuthScreens) {
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.error('[Navigation Error]', error);
    }
  }, [isAuthenticated, segments, splashDone]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [initialRoute, setInitialRoute] = useState<string | null>(null);


  // Determine initial route BEFORE anything renders
  useEffect(() => {
    (async () => {
      try {
        const hasLaunched = await AsyncStorage.getItem(HAS_LAUNCHED_KEY);
        if (hasLaunched === null) {
          setInitialRoute('onboarding');
          await AsyncStorage.setItem(HAS_LAUNCHED_KEY, 'true');
          console.log('[Layout] First launch → onboarding');
        } else {
          setInitialRoute('login');
          console.log('[Layout] Returning user → login');
        }
      } catch {
        setInitialRoute('onboarding');
      }
    })();
  }, []);

  const finishedRef = useRef(false);

  // Called ONCE when splash animation fully completes
  const handleSplashFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    console.log('[Layout] Splash finished — revealing:', initialRoute);
    // No navigation needed: Stack already renders the correct screen
    // via initialRouteName. We just remove the splash overlay.
    setShowSplash(false);
  }, [initialRoute]);

  // Don't render anything until we know the initial route
  // (prevents the flash of wrong screen beneath splash)
  if (initialRoute === null) {
    return (
      <View style={[styles.root, styles.loading]}>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <Provider store={store}>
      <AuthProvider>
        <NavigationGuard splashDone={!showSplash}>
          <View style={styles.root}>
            {/* Stack renders beneath splash — uses correct initial route */}
            <Stack
              screenOptions={{ headerShown: false }}
              initialRouteName={initialRoute}
            >
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="login" />
              <Stack.Screen name="create-account" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="scheduler" options={{ animation: 'slide_from_right' }} />
            </Stack>

            {/* Splash overlay — sits above everything, fades out to reveal correct screen */}
            {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
          </View>
          <StatusBar style={showSplash ? 'light' : 'dark'} />
        </NavigationGuard>
      </AuthProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    backgroundColor: '#1B5E20',
  },
});
