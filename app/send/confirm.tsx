import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '../../components/Button';
import { useWallet } from '../../context/WalletContext';

export default function ConfirmSendScreen() {
  const router = useRouter();
  const { address, amount, symbol } = useLocalSearchParams();
  const { sendTokens } = useWallet();
  const [status, setStatus] = useState<'review' | 'sending' | 'success'>('review');
  const [errorMessage, setErrorMessage] = useState('');
  const [txSignature, setTxSignature] = useState('');

  const handleSend = async () => {
    const amountNum = Number(amountStr);
    const to = typeof address === 'string' ? address : Array.isArray(address) ? address[0] : '';
    if (!to.trim() || !Number.isFinite(amountNum) || amountNum <= 0) {
      setErrorMessage('Enter a valid address and amount before sending.');
      return;
    }

    setErrorMessage('');
    setStatus('sending');
    try {
      const signature = await sendTokens({
        toAddress: to,
        amount: amountNum,
        symbol: tokenSymbol,
      });
      setTxSignature(signature);
      setStatus('success');
    } catch (error) {
      setStatus('review');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to send transaction.');
    }
  };

  const amountStr = typeof amount === 'string' ? amount : Array.isArray(amount) ? amount[0] : '';
  const tokenSymbol = (typeof symbol === 'string' ? symbol : 'SOL').toUpperCase();
  const fiatApprox = Number(amountStr) * 98.45;
  const fiatDisplay = Number.isFinite(fiatApprox) ? `~$${fiatApprox.toFixed(2)}` : '~$0.00';

  if (status === 'success') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContent}>
          <CheckCircle2 size={72} color="#30B36A" />
          <Text style={styles.successTitle}>Transaction Sent</Text>
          <Text style={styles.successDesc}>
            Your {amountStr || '—'} {tokenSymbol} is on its way.
          </Text>
          {txSignature ? (
            <Text style={styles.successMeta} numberOfLines={1} ellipsizeMode="middle">
              Tx: {txSignature}
            </Text>
          ) : null}
        </View>
        <View style={styles.footer}>
          <Button title="Done" onPress={() => router.dismissAll()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#101B3D', '#0D1533', '#0A112B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.headerIconBtn}>
              <ArrowLeft color="#8BB3FF" size={22} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Confirm Send</Text>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.amountBlock}>
            <Text style={styles.amountValue}>
              {amountStr || '0'} {tokenSymbol}
            </Text>
            <Text style={styles.fiatValue}>{fiatDisplay}</Text>
          </View>

          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>To</Text>
              <Text style={styles.detailValue} numberOfLines={1} ellipsizeMode="middle">
                {typeof address === 'string' ? address : Array.isArray(address) ? address[0] : '—'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Network Fee</Text>
              <Text style={styles.detailValue}>0.000005 {tokenSymbol}</Text>
            </View>
          </View>
          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Swipe to Send" onPress={handleSend} loading={status === 'sending'} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  scrollView: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingBottom: 16,
  },
  hero: {
    borderRadius: 24,
    padding: 14,
    marginBottom: 20,
    marginTop: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 38,
    height: 38,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  amountBlock: {
    alignItems: 'center',
    marginVertical: 28,
  },
  amountValue: {
    fontSize: 40,
    fontWeight: '800',
    color: '#F3F7FF',
  },
  fiatValue: {
    fontSize: 16,
    color: '#AFC0EA',
    marginTop: 8,
    fontWeight: '600',
  },
  detailsCard: {
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  detailLabel: {
    color: '#B6C6ED',
    fontSize: 14,
    fontWeight: '600',
  },
  detailValue: {
    color: '#F3F7FF',
    fontSize: 14,
    fontWeight: '600',
    maxWidth: '58%',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#223B73',
    marginVertical: 10,
  },
  footer: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#1A2747',
    backgroundColor: '#05081A',
  },
  successContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 8,
  },
  successDesc: {
    fontSize: 15,
    color: '#AFC0EA',
    textAlign: 'center',
    lineHeight: 22,
  },
  successMeta: {
    marginTop: 10,
    color: '#8BB3FF',
    fontSize: 12,
    maxWidth: '100%',
  },
  errorText: {
    color: '#F28B82',
    fontSize: 13,
    marginTop: 12,
    fontWeight: '500',
  },
});
