import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Button } from '../../components/Button';
import {
  clearPendingFirstPasscode,
  getPendingFirstPasscode,
} from '../../constants/pinOnboarding';

export default function ConfirmPinScreen() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [mismatch, setMismatch] = useState(false);

  const firstPin = getPendingFirstPasscode();

  // Only validate stash on mount. After a successful match we clear the stash; a
  // `firstPin`-dependent effect would then fire and replace back to /pin, looping.
  useEffect(() => {
    if (!getPendingFirstPasscode()) {
      router.replace('/onboarding/pin' as Href);
    }
  }, [router]);

  const handleBack = useCallback(() => {
    clearPendingFirstPasscode();
    router.back();
  }, [router]);

  const onCreatePin = () => {
    if (!firstPin || pin.length !== 6) return;
    if (pin === firstPin) {
      router.replace('/onboarding/biometric' as Href);
      clearPendingFirstPasscode();
    } else {
      setMismatch(true);
      setTimeout(() => {
        setPin('');
        setMismatch(false);
      }, 450);
    }
  };

  if (!firstPin) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft color="#FFFFFF" size={22} />
        </TouchableOpacity>
        <View style={styles.stepper}>
          {[0, 1, 2, 3].map((step) => (
            <View key={step} style={[styles.stepDot, step === 2 && styles.stepDotActive]} />
          ))}
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Confirm your Passcode</Text>
        <Text style={styles.description}>
          If you forget this PIN, you will not be able to recover your wallet on a new device.
        </Text>

        {mismatch ? (
          <Text style={styles.errorText}>Passcodes do not match. Try again.</Text>
        ) : null}

        <TextInput
          value={pin}
          onChangeText={(value) => {
            setMismatch(false);
            setPin(value.replace(/\D/g, '').slice(0, 6));
          }}
          keyboardType="number-pad"
          secureTextEntry
          textContentType="oneTimeCode"
          autoFocus
          style={styles.input}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title="Create PIN"
          onPress={onCreatePin}
          disabled={pin.length !== 6}
          style={styles.cta}
          textStyle={styles.ctaText}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerSpacer: {
    width: 24,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#424B68',
  },
  stepDotActive: {
    width: 20,
    borderRadius: 4,
    backgroundColor: '#8BB3FF',
  },
  content: {
    flex: 1,
    paddingTop: 26,
    paddingHorizontal: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 48,
    lineHeight: 54,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },
  description: {
    fontSize: 19,
    color: '#F6E48D',
    lineHeight: 29,
    textAlign: 'center',
    marginBottom: 26,
    paddingHorizontal: 8,
  },
  errorText: {
    color: '#FF9FA3',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  input: {
    height: 72,
    borderRadius: 20,
    backgroundColor: '#2B2D34',
    color: '#FFFFFF',
    fontSize: 30,
    letterSpacing: 10,
    paddingHorizontal: 22,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  cta: {
    backgroundColor: '#8C7CF2',
  },
  ctaText: {
    color: '#1A1A22',
    fontWeight: '700',
  },
});
