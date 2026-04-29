import { useCallback, useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WalletProvider, useWallet } from '../context/WalletContext';
import { Colors } from '../constants/Colors';
import { useFrameworkReady } from '../hooks/useFrameworkReady';
import { AppSplashOverlay } from '../components/AppSplashOverlay';

function RootLayoutNav() {
  const { isLoggedIn, hasWallet } = useWallet();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup =
      segments[0] === '(tabs)' ||
      segments[0] === 'send' ||
      segments[0] === 'receive' ||
      segments[0] === 'buy' ||
      segments[0] === 'settings' ||
      segments[0] === 'token' ||
      segments[0] === 'transaction';
    
    if (!isLoggedIn && inAuthGroup) {
      router.replace('/');
    } else if (isLoggedIn && !inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isLoggedIn, segments]);

  return (
    <Stack screenOptions={{ 
      headerShown: false,
      contentStyle: { backgroundColor: Colors.background }
    }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding/security" />
      <Stack.Screen name="onboarding/email" />
      <Stack.Screen name="onboarding/recovery" />
      <Stack.Screen name="onboarding/recovery-quiz" />
      <Stack.Screen name="onboarding/recovery-loading" />
      <Stack.Screen name="onboarding/username" />
      <Stack.Screen name="onboarding/import" />
      <Stack.Screen name="onboarding/pin" />
      <Stack.Screen name="onboarding/confirm-pin" />
      <Stack.Screen name="onboarding/biometric" />
      <Stack.Screen name="onboarding/creating-wallet" />
      <Stack.Screen name="onboarding/success" />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="send/index" options={{ presentation: 'modal' }} />
      <Stack.Screen name="send/confirm" options={{ presentation: 'modal' }} />
      <Stack.Screen name="receive/index" options={{ presentation: 'modal' }} />
      <Stack.Screen name="buy/index" options={{ presentation: 'modal' }} />
      <Stack.Screen name="token/[symbol]" options={{ presentation: 'card' }} />
      <Stack.Screen name="transaction/[id]" options={{ presentation: 'card' }} />
    </Stack>
  );
}

export default function RootLayout() {
  useFrameworkReady();
  const [splashDone, setSplashDone] = useState(false);
  const onSplashFinish = useCallback(() => setSplashDone(true), []);

  return (
    <WalletProvider>
      <StatusBar style="dark" />
      <RootLayoutNav />
      {!splashDone ? <AppSplashOverlay onFinish={onSplashFinish} /> : null}
    </WalletProvider>
  );
}
