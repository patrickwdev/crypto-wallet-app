import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Button } from '../../components/Button';
import { useWallet } from '../../context/WalletContext';

const WORD_COUNT = 12;

export default function ImportWalletScreen() {
  const router = useRouter();
  const { prepareImportedWallet } = useWallet();
  const [words, setWords] = useState<string[]>(() => Array.from({ length: WORD_COUNT }, () => ''));
  const [error, setError] = useState<string | null>(null);

  const setWordAt = useCallback((index: number, value: string) => {
    setError(null);
    setWords((prev) => {
      const next = [...prev];
      next[index] = value.trim().replace(/\s+/g, '');
      return next;
    });
  }, []);

  const onContinue = () => {
    const phrase = words.map((w) => w.trim().toLowerCase()).join(' ');
    try {
      prepareImportedWallet(phrase);
      router.push('/onboarding/recovery-loading' as Href);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
  };

  const allFilled = words.every((w) => w.trim().length > 0);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color="#FFFFFF" size={22} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Recovery phrase</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Enter your 12-word phrase</Text>
          <Text style={styles.subtitle}>
            Type each word in order. Only you should see this screen—anyone with this phrase can
            access your wallet.
          </Text>

          <View style={styles.grid}>
            {words.map((word, index) => (
              <View key={index} style={styles.wordRow}>
                <Text style={styles.wordIndex}>{index + 1}</Text>
                <TextInput
                  value={word}
                  onChangeText={(v) => setWordAt(index, v)}
                  placeholder="word"
                  placeholderTextColor="#6D7BA7"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="none"
                  style={styles.input}
                />
              </View>
            ))}
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={onContinue}
            disabled={!allFilled}
            style={styles.cta}
            textStyle={styles.ctaText}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  flex: {
    flex: 1,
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
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 24,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: '#B7C4E6',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    backgroundColor: '#0B122B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E2B57',
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  wordRow: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  wordIndex: {
    width: 22,
    color: '#8FA1CD',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2D427A',
    backgroundColor: '#111C3D',
    color: '#FFFFFF',
    paddingHorizontal: 10,
    fontSize: 15,
    fontWeight: '500',
  },
  errorText: {
    marginTop: 14,
    color: '#FF9FA3',
    fontSize: 13,
    lineHeight: 19,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    paddingTop: 10,
  },
  cta: {
    backgroundColor: '#FFFFFF',
  },
  ctaText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
