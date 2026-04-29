import React, { useEffect, useRef } from 'react';
import { Animated, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

export default function CreatingWalletScreen() {
  const router = useRouter();
  const pulseA = useRef(new Animated.Value(0.5)).current;
  const pulseB = useRef(new Animated.Value(0.5)).current;
  const pulseC = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const buildPulse = (value: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0.4,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      );

    const a = buildPulse(pulseA, 0);
    const b = buildPulse(pulseB, 150);
    const c = buildPulse(pulseC, 300);
    a.start();
    b.start();
    c.start();

    const timer = setTimeout(() => {
      router.replace('/onboarding/success' as Href);
    }, 3400);

    return () => {
      clearTimeout(timer);
      a.stop();
      b.stop();
      c.stop();
    };
  }, [pulseA, pulseB, pulseC, router]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <View style={styles.dotsRow}>
          <Animated.View style={[styles.dot, { opacity: pulseA }]} />
          <Animated.View style={[styles.dot, { opacity: pulseB }]} />
          <Animated.View style={[styles.dot, { opacity: pulseC }]} />
        </View>
        <Text style={styles.title}>Creating wallet</Text>
        <Text style={styles.subtitle}>Adding a social wallet</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 26,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#9D8AFF',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 50,
    lineHeight: 56,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: '#A9B3CF',
    fontSize: 18,
    lineHeight: 25,
    textAlign: 'center',
  },
});
