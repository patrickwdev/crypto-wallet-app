import React, { useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Button } from '../components/Button';
import { type Network, useWallet } from '../context/WalletContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { logout, network, setNetwork } = useWallet();
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef(false);

  const onResetWallet = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    try {
      await logout();
      router.replace('/' as Href);
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Configure your wallet preferences here.</Text>

        <Text style={styles.sectionLabel}>Solana network</Text>
        <Text style={styles.sectionHint}>Balance on the home screen uses this cluster. Devnet SOL is shown in SOL only.</Text>
        <View style={styles.segmentRow}>
          {(['Mainnet', 'Devnet'] as const satisfies readonly Network[]).map((net) => {
            const selected = network === net;
            return (
              <TouchableOpacity
                key={net}
                style={[styles.segment, selected && styles.segmentSelected]}
                onPress={() => setNetwork(net)}
                activeOpacity={0.85}
              >
                <Text style={[styles.segmentLabel, selected && styles.segmentLabelSelected]}>{net}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.resetWrap}>
          <Button
            title="Reset Wallet"
            variant="danger"
            onPress={() => void onResetWallet()}
            loading={loading}
            disabled={loading}
          />
        </View>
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
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: '#AFC0EA',
    fontSize: 14,
    lineHeight: 20,
  },
  resetWrap: {
    marginTop: 28,
  },
  sectionLabel: {
    color: '#F1F4FF',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 28,
    marginBottom: 6,
  },
  sectionHint: {
    color: '#8B9BC4',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 10,
  },
  segment: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#111C3D',
    borderWidth: 1,
    borderColor: '#243A73',
    alignItems: 'center',
  },
  segmentSelected: {
    borderColor: '#5B8CFF',
    backgroundColor: '#1A2D61',
  },
  segmentLabel: {
    color: '#AFC0EA',
    fontSize: 14,
    fontWeight: '700',
  },
  segmentLabelSelected: {
    color: '#FFFFFF',
  },
});
