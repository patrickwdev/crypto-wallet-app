import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Button } from '../../components/Button';
import { setPendingFirstPasscode } from '../../constants/pinOnboarding';

export default function PinScreen() {
  const router = useRouter();
  const [pin, setPin] = useState('');

  const onContinue = () => {
    if (pin.length !== 6) return;
    setPendingFirstPasscode(pin);
    setPin('');
    router.push('/onboarding/confirm-pin' as Href);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#FFFFFF" size={22} />
        </TouchableOpacity>
        <View style={styles.stepper}>
          {[0, 1, 2, 3].map((step) => (
            <View key={step} style={[styles.stepDot, step === 1 && styles.stepDotActive]} />
          ))}
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Create a Passcode</Text>
        <Text style={styles.description}>
          This is used to secure your wallet on all your devices. This cannot be recovered.
        </Text>

        <TextInput
          value={pin}
          onChangeText={(value) => setPin(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          secureTextEntry
          textContentType="oneTimeCode"
          autoFocus
          style={styles.input}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={onContinue}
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
    color: '#AAB4D0',
    lineHeight: 29,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 8,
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
