import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

const SPLASH_MS = 2200;

void SplashScreen.preventAutoHideAsync().catch(() => {});

type Props = {
  onFinish: () => void;
};

export function AppSplashOverlay({ onFinish }: Props) {
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      await new Promise((r) => setTimeout(r, SPLASH_MS));
      if (cancelled) return;
      await SplashScreen.hideAsync().catch(() => {});
      onFinish();
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [onFinish]);

  return (
    <View style={styles.root} pointerEvents="auto">
      <Text style={styles.title}>Crypto</Text>
      <ActivityIndicator size="small" color="#6EA0FF" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#05081A',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 52,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
  },
  loader: {
    marginTop: 20,
  },
});
