import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Wallet } from 'lucide-react-native';
import { Button } from '../components/Button';

export default function WelcomeScreen() {
  const router = useRouter();

  const openCreatePanel = useCallback(() => {
    router.push('/onboarding/security' as Href);
  }, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.iconContainer}>
            <Wallet size={88} color="#1D4ED8" />
          </View>
        </View>
      </View>

      <View style={styles.footerCard}>
        <Text style={styles.title}>Crypto Your Way</Text>
        <Button
          title="Create wallet"
          onPress={openCreatePanel}
          style={styles.button}
          textStyle={styles.primaryButtonText}
        />
        <Button
          title="I already have a wallet"
          variant="secondary"
          onPress={() => router.push('/onboarding/import' as Href)}
          style={styles.secondaryButton}
          textStyle={styles.secondaryButtonText}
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
  content: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  heroCard: {
    width: '100%',
    marginHorizontal: 16,
    flex: 1,
    minHeight: 0,
    maxHeight: 520,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  title: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'left',
    lineHeight: 42,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  footerCard: {
    paddingHorizontal: 20,
    paddingTop: 18,
    marginHorizontal: 16,
    marginBottom: 12,
    marginTop: 0,
    borderRadius: 18,
    backgroundColor: '#0D1533',
    paddingBottom: 20,
  },
  button: {
    marginTop: 10,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  primaryButtonText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#1E3A8A',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
  },
});
