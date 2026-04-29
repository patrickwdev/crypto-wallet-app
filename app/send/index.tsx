import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { ArrowLeft, ScanLine } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '../../components/Button';
import { useWallet } from '../../context/WalletContext';

export default function SendScreen() {
  const router = useRouter();
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();
  const { getTokenBalance, getRecentRecipients, network } = useWallet();
  const tokenSymbol = (typeof symbol === 'string' ? symbol : 'SOL').toUpperCase();
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [tokenBalance, setTokenBalance] = useState<number | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [recentRecipients, setRecentRecipients] = useState<string[]>([]);
  const [showRecentRecipients, setShowRecentRecipients] = useState(false);
  const trimmedAddress = address.trim();
  const isBtcAddress = (value: string) =>
    /^(bc1|tb1)[a-zA-HJ-NP-Z0-9]{11,71}$/.test(value) ||
    /^[13mn2][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(value);
  const isXrpAddress = (value: string) => /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(value);
  const isSolanaAddress = (value: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);
  const isAddressValid =
    tokenSymbol === 'BTC'
      ? isBtcAddress(trimmedAddress)
      : tokenSymbol === 'XRP'
        ? isXrpAddress(trimmedAddress)
        : isSolanaAddress(trimmedAddress);
  const addressHint = (() => {
    const t = trimmedAddress;
    if (tokenSymbol === 'BTC') {
      const base = 'Enter a valid BTC address (bc1, tb1, 1, 3, m, n, or 2 prefix).';
      if (/^0x[a-fA-F0-9]{40}$/i.test(t)) return `${base} This looks like an Ethereum address.`;
      if (isSolanaAddress(t)) return `${base} This looks like a Solana address.`;
      if (/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(t)) return `${base} This looks like an XRP address.`;
      return base;
    }
    if (tokenSymbol === 'XRP') {
      const base = 'Enter a valid XRP classic address (starts with r).';
      if (/^0x[a-fA-F0-9]{40}$/i.test(t)) return `${base} This looks like an Ethereum address.`;
      if (isSolanaAddress(t)) return `${base} This looks like a Solana address.`;
      if (/^(bc1|tb1)/i.test(t) || /^[13mn2][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(t)) {
        return `${base} This looks like a Bitcoin address.`;
      }
      return base;
    }
    return 'Enter a valid Solana address.';
  })();
  const showAddressError = trimmedAddress.length > 0 && !isAddressValid;
  const amountTrimmed = amount.trim();
  const amountNum = amountTrimmed === '' ? NaN : Number(amountTrimmed);
  const isAmountFinite = Number.isFinite(amountNum);
  const amountExceedsBalance =
    !balanceLoading &&
    tokenBalance != null &&
    Number.isFinite(tokenBalance) &&
    isAmountFinite &&
    amountNum > tokenBalance;
  const showInsufficientBalance = amountTrimmed.length > 0 && amountExceedsBalance;
  const canReview = Boolean(
    amountTrimmed && isAddressValid && isAmountFinite && amountNum > 0 && !amountExceedsBalance,
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setBalanceLoading(true);
      void Promise.all([getTokenBalance(tokenSymbol), getRecentRecipients()])
        .then(([balance, recipients]) => {
          if (!active) return;
          setTokenBalance(balance);
          setRecentRecipients(recipients);
        })
        .finally(() => {
          if (!active) return;
          setBalanceLoading(false);
        });
      return () => {
        active = false;
      };
    }, [getTokenBalance, getRecentRecipients, tokenSymbol, network]),
  );

  const formatBalance = (value: number) => {
    const max = value >= 1 ? 6 : 8;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: max });
  };

  const balanceToAmountInput = (value: number) => {
    if (!Number.isFinite(value) || value <= 0) return '';
    const s = value.toFixed(8).replace(/\.?0+$/, '');
    return s === '' ? '0' : s;
  };

  const canUseMax =
    !balanceLoading && tokenBalance != null && Number.isFinite(tokenBalance) && tokenBalance > 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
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
            <Text style={styles.headerTitle}>Send {tokenSymbol}</Text>
            <TouchableOpacity style={styles.headerIconBtn}>
              <ScanLine color="#8BB3FF" size={22} />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>To</Text>
            <TextInput
              style={[styles.input, showAddressError ? styles.inputError : undefined]}
              placeholder="Wallet address or ENS"
              placeholderTextColor="#7D8AB8"
              value={address}
              onChangeText={setAddress}
              onFocus={() => setShowRecentRecipients(true)}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {showRecentRecipients && recentRecipients.length > 0 ? (
              <View style={styles.recentList}>
                {recentRecipients.map((recipient) => (
                  <TouchableOpacity
                    key={recipient}
                    onPress={() => {
                      setAddress(recipient);
                      setShowRecentRecipients(false);
                    }}
                    style={styles.recentItem}
                  >
                    <Text style={styles.recentItemText} numberOfLines={1} ellipsizeMode="middle">
                      {recipient}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
            {showAddressError ? <Text style={styles.validationText}>{addressHint}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Amount</Text>
            <View
              style={[styles.amountContainer, showInsufficientBalance ? styles.amountContainerError : undefined]}
            >
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor="#7D8AB8"
                keyboardType="decimal-pad"
                value={amount}
                onFocus={() => setShowRecentRecipients(false)}
                onChangeText={setAmount}
              />
              <Text style={styles.currencyText}>{tokenSymbol}</Text>
            </View>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceText}>
                Balance: {balanceLoading || tokenBalance == null ? '...' : formatBalance(tokenBalance)}{' '}
                {tokenSymbol}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                disabled={!canUseMax}
                onPress={() => {
                  if (tokenBalance != null) setAmount(balanceToAmountInput(tokenBalance));
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[styles.maxButtonText, !canUseMax && styles.maxButtonTextDisabled]}>Max</Text>
              </TouchableOpacity>
            </View>
            {showInsufficientBalance ? (
              <Text style={styles.balanceInsufficientText}>Insufficient balance.</Text>
            ) : null}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Review"
          onPress={() =>
            router.push({
              pathname: '/send/confirm',
              params: { address, amount, symbol: tokenSymbol },
            } as Href)
          }
          disabled={!canReview}
          style={!canReview ? styles.buttonDisabled : undefined}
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
    marginBottom: 16,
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
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: '#B6C6ED',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    padding: 14,
    color: '#F3F7FF',
    fontSize: 15,
  },
  inputError: {
    borderColor: '#F28B82',
  },
  recentList: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#223B73',
    backgroundColor: '#0B1430',
    overflow: 'hidden',
  },
  recentItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2A56',
  },
  recentItemText: {
    color: '#CFE0FF',
    fontSize: 13,
    fontWeight: '500',
  },
  validationText: {
    color: '#F28B82',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
  balanceInsufficientText: {
    color: '#F28B82',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
    alignSelf: 'flex-start',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    paddingHorizontal: 14,
  },
  amountContainerError: {
    borderColor: '#F28B82',
  },
  amountInput: {
    flex: 1,
    paddingVertical: 14,
    color: '#F3F7FF',
    fontSize: 28,
    fontWeight: '700',
  },
  currencyText: {
    color: '#8BB3FF',
    fontSize: 16,
    fontWeight: '700',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 12,
  },
  balanceText: {
    flex: 1,
    color: '#AFC0EA',
    fontSize: 12,
    fontWeight: '500',
  },
  maxButtonText: {
    color: '#8BB3FF',
    fontSize: 12,
    fontWeight: '500',
  },
  maxButtonTextDisabled: {
    color: '#5A6B94',
  },
  footer: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#1A2747',
    backgroundColor: '#05081A',
  },
  buttonDisabled: {
    backgroundColor: '#243A73',
    opacity: 0.65,
  },
});
