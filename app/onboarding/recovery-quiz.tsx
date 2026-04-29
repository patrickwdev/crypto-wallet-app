import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Button } from '../../components/Button';
import { pickRandomRecoveryIndices } from '../../constants/recoveryPhrase';
import { useWallet } from '../../context/WalletContext';

const QUIZ_WORD_COUNT = 6;

export default function RecoveryPhraseQuizScreen() {
  const router = useRouter();
  const { getPendingRecoveryPhrase, confirmRecoveryPhrase } = useWallet();
  const recoveryPhrase = getPendingRecoveryPhrase();
  const quizIndices = useMemo(
    () => pickRandomRecoveryIndices(recoveryPhrase.length, QUIZ_WORD_COUNT),
    [recoveryPhrase.length],
  );
  const [answersByIndex, setAnswersByIndex] = useState<Record<number, string>>(
    Object.fromEntries(quizIndices.map((index) => [index, ''])),
  );
  const [showError, setShowError] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const hiddenIndexSet = useMemo(() => new Set(quizIndices), [quizIndices]);

  const allFilled = quizIndices.every((index) => (answersByIndex[index] ?? '').trim().length > 0);
  const allCorrect = quizIndices.every(
    (seedIndex) =>
      (answersByIndex[seedIndex] ?? '').trim().toLowerCase() ===
      recoveryPhrase[seedIndex].toLowerCase(),
  );

  useEffect(() => {
    if (recoveryPhrase.length === 0) {
      router.replace('/onboarding/security');
    }
  }, [recoveryPhrase.length, router]);

  if (recoveryPhrase.length === 0) {
    return null;
  }

  const handleSubmit = () => {
    setHasSubmitted(true);
    if (!allFilled || !allCorrect) {
      setShowError(true);
      return;
    }
    confirmRecoveryPhrase();
    router.push('/onboarding/recovery-loading');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#FFFFFF" size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirm Recovery Phrase</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>Fill in the missing 6 words</Text>
        <Text style={styles.subtitle}>
          Use your recovery phrase to complete the blank entries below.
        </Text>

        <View style={styles.phraseCard}>
          <View style={styles.column}>
            {recoveryPhrase.slice(0, 6).map((word, offset) => {
              const phraseIndex = offset;
              const isHidden = hiddenIndexSet.has(phraseIndex);
              return (
                <View key={phraseIndex} style={styles.wordRow}>
                  <Text style={styles.wordIndex}>{phraseIndex + 1}</Text>
                  {isHidden ? (
                    <TextInput
                      value={answersByIndex[phraseIndex] ?? ''}
                      onChangeText={(value) => {
                        setShowError(false);
                        setAnswersByIndex((prev) => ({ ...prev, [phraseIndex]: value }));
                      }}
                      placeholder="______"
                      placeholderTextColor="#6D7BA7"
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={[
                        styles.inlineInput,
                        hasSubmitted
                          ? (answersByIndex[phraseIndex] ?? '').trim().toLowerCase() ===
                            recoveryPhrase[phraseIndex].toLowerCase()
                            ? styles.inputCorrect
                            : styles.inputIncorrect
                          : null,
                      ]}
                    />
                  ) : (
                    <Text style={styles.wordText}>{word}</Text>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.columnDivider} />

          <View style={styles.column}>
            {recoveryPhrase.slice(6, 12).map((word, offset) => {
              const phraseIndex = offset + 6;
              const isHidden = hiddenIndexSet.has(phraseIndex);
              return (
                <View key={phraseIndex} style={styles.wordRow}>
                  <Text style={styles.wordIndex}>{phraseIndex + 1}</Text>
                  {isHidden ? (
                    <TextInput
                      value={answersByIndex[phraseIndex] ?? ''}
                      onChangeText={(value) => {
                        setShowError(false);
                        setAnswersByIndex((prev) => ({ ...prev, [phraseIndex]: value }));
                      }}
                      placeholder="______"
                      placeholderTextColor="#6D7BA7"
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={[
                        styles.inlineInput,
                        hasSubmitted
                          ? (answersByIndex[phraseIndex] ?? '').trim().toLowerCase() ===
                            recoveryPhrase[phraseIndex].toLowerCase()
                            ? styles.inputCorrect
                            : styles.inputIncorrect
                          : null,
                      ]}
                    />
                  ) : (
                    <Text style={styles.wordText}>{word}</Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {showError ? (
          <Text style={styles.errorText}>
            One or more words are incorrect. Double-check your recovery phrase and try again.
          </Text>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          title="Confirm & Continue"
          onPress={handleSubmit}
          disabled={!allFilled}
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
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  contentContainer: {
    paddingTop: 6,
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
    marginBottom: 14,
  },
  phraseCard: {
    backgroundColor: '#0B122B',
    borderColor: '#1E2B57',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    gap: 8,
  },
  columnDivider: {
    width: 1,
    backgroundColor: '#1E2B57',
    marginHorizontal: 12,
  },
  wordRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordIndex: {
    width: 22,
    color: '#8FA1CD',
    fontSize: 13,
    fontWeight: '600',
  },
  wordText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  inlineInput: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2D427A',
    backgroundColor: '#111C3D',
    color: '#FFFFFF',
    paddingHorizontal: 10,
    fontSize: 14,
  },
  inputCorrect: {
    borderColor: '#2FB56E',
    backgroundColor: '#132A24',
  },
  inputIncorrect: {
    borderColor: '#E05A5A',
    backgroundColor: '#2A171D',
  },
  errorText: {
    marginTop: 12,
    color: '#FF9FA3',
    fontSize: 13,
    lineHeight: 19,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    paddingTop: 10,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
  },
  continueButtonText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
