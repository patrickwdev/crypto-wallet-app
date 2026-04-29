import React, { useCallback, useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter, type Href } from 'expo-router';
import { Lock, X } from 'lucide-react-native';
import { Button } from '../../components/Button';

const BIOMETRICS_PREF_KEY = 'biometricsPreferred';

export default function BiometricOnboardingScreen() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const inFlightRef = useRef(false);

  const complete = useCallback(
    async (preferred: boolean) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setBusy(true);
      try {
        await AsyncStorage.setItem(BIOMETRICS_PREF_KEY, preferred ? 'true' : 'false');
        router.replace('/onboarding/creating-wallet' as Href);
      } finally {
        inFlightRef.current = false;
        setBusy(false);
      }
    },
    [router],
  );

  const onEnableBiometrics = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    try {
      let preferred = false;
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        if (hasHardware && enrolled) {
          const result = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Enable biometrics',
            cancelLabel: 'Cancel',
          });
          preferred = result.success;
        }
      } catch {
        preferred = false;
      }
      await AsyncStorage.setItem(BIOMETRICS_PREF_KEY, preferred ? 'true' : 'false');
      router.replace('/onboarding/creating-wallet' as Href);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => void complete(false)}
          style={styles.closeBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          disabled={busy}
        >
          <X color="#FFFFFF" size={26} />
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <View style={styles.iconWrap}>
          <Lock color="#FFFFFF" size={72} strokeWidth={1.8} />
        </View>
        <Text style={styles.title}>Unlock Quicker</Text>
        <Text style={styles.body}>
          Unlock the app with your face or fingerprint, no passcode typing required.
        </Text>
      </View>

      <View style={styles.footer}>
        <Button
          title="Enable biometrics"
          onPress={() => void onEnableBiometrics()}
          disabled={busy}
          style={styles.primaryBtn}
          textStyle={styles.primaryBtnText}
        />
        <Button
          title="Not now"
          variant="secondary"
          onPress={() => void complete(false)}
          disabled={busy}
          style={styles.secondaryBtn}
          textStyle={styles.secondaryBtnText}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  topBar: {
    paddingHorizontal: 14,
    paddingTop: 6,
    alignItems: 'flex-start',
  },
  closeBtn: {
    padding: 8,
    marginLeft: -4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconWrap: {
    marginBottom: 28,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },
  body: {
    color: '#E8EDFF',
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
    maxWidth: 340,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: '#FFFFFF',
  },
  primaryBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: '#1E3A8A',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  secondaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
