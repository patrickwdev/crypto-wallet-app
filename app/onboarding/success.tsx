import React, { useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Flag } from 'lucide-react-native';
import { useRouter, type Href } from 'expo-router';
import { Button } from '../../components/Button';
import { useWallet } from '../../context/WalletContext';

export default function SuccessScreen() {
  const router = useRouter();
  const { createWallet } = useWallet();
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef(false);

  const onExplore = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    try {
      await createWallet();
      router.replace('/(tabs)' as Href);
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <View style={styles.iconWrap}>
          <Flag color="#FFFFFF" size={170} strokeWidth={1.4} />
        </View>
        <Text style={styles.title}>You&apos;re All Set</Text>
        <Text style={styles.body}>
          Your wallet is secured, and only you hold the keys. Start exploring your wallet!
        </Text>
      </View>
      <View style={styles.footer}>
        <Button
          title="Explore"
          onPress={() => void onExplore()}
          loading={loading}
          disabled={loading}
          style={styles.exploreBtn}
          textStyle={styles.exploreBtnText}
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  iconWrap: {
    marginBottom: 34,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },
  body: {
    color: '#B7C4E6',
    fontSize: 24,
    lineHeight: 34,
    textAlign: 'center',
    maxWidth: 380,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  exploreBtn: {
    backgroundColor: '#FFFFFF',
  },
  exploreBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
