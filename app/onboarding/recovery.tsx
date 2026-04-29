import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Eye } from 'lucide-react-native';
import { Button } from '../../components/Button';
import { useWallet } from '../../context/WalletContext';

export default function RecoveryWalletScreen() {
  const router = useRouter();
  const { getPendingRecoveryPhrase } = useWallet();
  const [isRevealed, setIsRevealed] = useState(false);
  const recoveryPhrase = getPendingRecoveryPhrase();

  useEffect(() => {
    if (recoveryPhrase.length === 0) {
      router.replace('/onboarding/security');
    }
  }, [recoveryPhrase.length, router]);

  if (recoveryPhrase.length === 0) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#FFFFFF" size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Recovery Phrase</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.seedContainer}>
          <View style={styles.grid}>
            {recoveryPhrase.map((word, index) => (
              <View key={index} style={styles.wordBadge}>
                <Text style={styles.wordIndex}>{index + 1}</Text>
                <Text style={styles.wordText}>{isRevealed ? word : '••••••'}</Text>
              </View>
            ))}
          </View>

          {!isRevealed ? (
            <View style={styles.blurOverlay} pointerEvents="none">
              <Text style={styles.overlayTitle}>Write it Down</Text>
              <Text style={styles.overlayBody}>
                Make sure no one is watching-this phrase gives full access to your wallet. Never share
                it with anyone.
              </Text>
            </View>
          ) : null}

          <TouchableOpacity style={styles.showRow} onPress={() => setIsRevealed((prev) => !prev)}>
            <Eye color={isRevealed ? '#8BB3FF' : '#FFFFFF'} size={20} />
            <Text style={[styles.showText, isRevealed && styles.showTextActive]}>
              {isRevealed ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={() => router.push('/onboarding/recovery-quiz')}
          disabled={!isRevealed}
          style={styles.continueButton}
          textStyle={styles.continueButtonText}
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
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  seedContainer: {
    backgroundColor: '#0B122B',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 54,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E2B57',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  wordBadge: {
    width: '48%',
    backgroundColor: '#111C3D',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordIndex: {
    color: '#8FA1CD',
    marginRight: 8,
    fontSize: 13,
    width: 20,
  },
  wordText: {
    color: '#DCE7FF',
    fontSize: 15,
    fontWeight: '500',
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 8, 26, 0.92)',
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  overlayTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
  },
  overlayBody: {
    color: '#B7C4E6',
    fontSize: 17,
    lineHeight: 25,
    textAlign: 'center',
  },
  showRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 30,
    elevation: 8,
  },
  showText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  showTextActive: {
    color: '#8BB3FF',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    paddingTop: 8,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
  },
  continueButtonText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
