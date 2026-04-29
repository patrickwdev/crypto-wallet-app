import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { KeyRound, PenLine, X } from 'lucide-react-native';
import { Button } from '../../components/Button';
import { useWallet } from '../../context/WalletContext';

type StepItem = {
  title: string;
  body: string;
  Icon: typeof PenLine;
};

const STEPS: StepItem[] = [
  {
    title: 'Get Pen & Paper',
    body: 'Your recovery phrase is safest when written on paper and stored in a secure place.',
    Icon: PenLine,
  },
  {
    title: 'Your Recovery Phrase, Your Control',
    body: "You'll get a recovery phrase - a unique set of 12 words that only you should know.",
    Icon: KeyRound,
  },
];

const STEP_PROGRESS_MS = 2400;

export default function SecurityWalkthroughScreen() {
  const router = useRouter();
  const { startWalletCreation } = useWallet();
  const [stepIndex, setStepIndex] = useState(0);
  const isLastStep = stepIndex === STEPS.length - 1;
  const current = useMemo(() => STEPS[stepIndex], [stepIndex]);
  const stepProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    stepProgress.setValue(0);
    const animation = Animated.timing(stepProgress, {
      toValue: 1,
      duration: STEP_PROGRESS_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animation.start(({ finished }) => {
      if (!finished) return;
      if (stepIndex < STEPS.length - 1) {
        setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
      }
    });
    return () => {
      animation.stop();
    };
  }, [stepIndex, stepProgress]);

  const onContinue = () => {
    if (isLastStep) {
      startWalletCreation();
      router.push('/onboarding/recovery' as Href);
      return;
    }
    setStepIndex((prev) => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.progressRow}>
          {STEPS.map((_, index) => (
            <View key={index} style={styles.progressSegment}>
              {index < stepIndex ? <View style={[styles.progressFillBase, styles.progressFillDone]} /> : null}
              {index === stepIndex ? (
                <Animated.View
                  style={[
                    styles.progressFillBase,
                    styles.progressFillActive,
                    {
                      width: stepProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              ) : null}
            </View>
          ))}
        </View>
        <TouchableOpacity
          onPress={() => router.replace('/' as Href)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <X size={26} color="#A7B4D9" />
        </TouchableOpacity>
      </View>

      <View style={styles.centerContent}>
        <View style={styles.iconWrap}>
          <current.Icon size={160} color="#FFFFFF" strokeWidth={1.6} />
        </View>

        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.body}>{current.body}</Text>
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={onContinue}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  progressRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    marginRight: 12,
  },
  progressSegment: {
    height: 3,
    borderRadius: 2,
    flex: 1,
    backgroundColor: '#1E2B57',
    overflow: 'hidden',
  },
  progressFillBase: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 2,
  },
  progressFillDone: {
    backgroundColor: '#FFFFFF',
  },
  progressFillActive: {
    backgroundColor: '#8BB3FF',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 28,
  },
  iconWrap: {
    width: 280,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 44,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },
  body: {
    color: '#B4C0E0',
    fontSize: 20,
    lineHeight: 30,
    textAlign: 'center',
    maxWidth: 360,
    marginBottom: 20,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    paddingTop: 6,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
  },
  continueButtonText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
