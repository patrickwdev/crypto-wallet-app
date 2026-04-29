import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Pressable,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ChevronRight, CreditCard, Delete } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const USDC_ICON = 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png';
const TOKEN_ICONS: Record<string, string> = {
  SOL: 'https://cryptologos.cc/logos/solana-sol-logo.png',
  BTC: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
  ETH: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
  USDC: USDC_ICON,
  XRP: 'https://cryptologos.cc/logos/xrp-xrp-logo.png',
};

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'] as const;

export default function BuyScreen() {
  const router = useRouter();
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();
  const tokenSymbol = (typeof symbol === 'string' ? symbol : 'USDC').toUpperCase();
  const tokenIcon = TOKEN_ICONS[tokenSymbol] ?? USDC_ICON;
  const [raw, setRaw] = useState('');

  const mainAmount = useMemo(() => {
    if (raw === '' || raw === '.') return '$0';
    return `$${raw}`;
  }, [raw]);

  const totalDisplay = useMemo(() => {
    if (raw === '' || raw === '.' || raw.endsWith('.')) {
      const n = parseFloat(raw === '.' ? '0' : raw || '0');
      return `$${Number.isNaN(n) ? '0.00' : n.toFixed(2)}`;
    }
    const n = parseFloat(raw);
    if (Number.isNaN(n)) return '$0.00';
    return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }, [raw]);

  const onKey = (key: string) => {
    if (key === 'del') {
      setRaw((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '.') {
      setRaw((prev) => {
        if (prev.includes('.')) return prev;
        return prev === '' ? '0.' : `${prev}.`;
      });
      return;
    }
    setRaw((prev) => {
      if (prev === '0' && key !== '.') return key;
      const next = prev + key;
      if (next.replace('.', '').length > 12) return prev;
      return next;
    });
  };

  const setChip = (v: string) => {
    if (v === 'max') setRaw('5000');
    else setRaw(v);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#101B3D', '#0D1533', '#0A112B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <ArrowLeft size={22} color="#8BB3FF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Buy {tokenSymbol}</Text>
          <View style={styles.headerSpacer} />
        </View>
      </LinearGradient>

      <Text style={styles.amount}>{mainAmount}</Text>

      <View style={styles.chips}>
        <TouchableOpacity style={styles.chip} onPress={() => setChip('10')}>
          <Text style={styles.chipText}>$10.00</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.chip} onPress={() => setChip('20')}>
          <Text style={styles.chipText}>$20.00</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.chip} onPress={() => setChip('max')}>
          <Text style={styles.chipText}>Max</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.assetCard} activeOpacity={0.85}>
        <View style={styles.assetLeft}>
          <View style={styles.tokenWrap}>
            <Image source={{ uri: tokenIcon }} style={styles.tokenImg} />
            <View style={styles.chainBadge} />
          </View>
          <View>
            <Text style={styles.depositLabel}>Deposit</Text>
            <Text style={styles.assetSym}>{tokenSymbol}</Text>
          </View>
        </View>
        <ChevronRight size={20} color="#AFC0EA" />
      </TouchableOpacity>

      <View style={styles.keypad}>
        {KEYS.map((k) => (
          <Pressable
            key={k}
            style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
            onPress={() => (k === 'del' ? onKey('del') : onKey(k))}
          >
            {k === 'del' ? (
              <Delete size={22} color="#F3F7FF" />
            ) : (
              <Text style={styles.keyText}>{k}</Text>
            )}
          </Pressable>
        ))}
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summary}>
          <View>
            <Text style={styles.summaryLabel}>Deposit With {'>'}</Text>
            <View style={styles.debitRow}>
              <CreditCard size={16} color="#8BB3FF" />
              <Text style={styles.debitText}>Debit Card</Text>
            </View>
          </View>
          <View style={styles.summaryRight}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.totalValue}>{totalDisplay}</Text>
          </View>
        </View>
      </View>

      <View style={styles.swipeTrack}>
        <View style={styles.swipeThumb}>
          <ChevronRight size={18} color="#FFFFFF" />
        </View>
        <Text style={styles.swipeLabel}>Swipe to deposit</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  hero: {
    borderRadius: 24,
    marginHorizontal: 14,
    marginTop: 4,
    padding: 14,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 38,
    height: 38,
  },
  amount: {
    textAlign: 'center',
    fontSize: 48,
    fontWeight: '800',
    color: '#F3F7FF',
    marginTop: 8,
    marginBottom: 16,
  },
  chips: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#223B73',
    backgroundColor: '#0F1835',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#AFC0EA',
  },
  assetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#0F1835',
    borderWidth: 1,
    borderColor: '#223B73',
  },
  assetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tokenWrap: {
    position: 'relative',
  },
  tokenImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A2C58',
  },
  chainBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: '#5D8DFF',
    borderWidth: 2,
    borderColor: '#0F1835',
  },
  depositLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F3F7FF',
  },
  assetSym: {
    fontSize: 13,
    color: '#AFC0EA',
    marginTop: 2,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 12,
    maxWidth: 360,
    alignSelf: 'center',
  },
  key: {
    width: '28%',
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 100,
  },
  keyPressed: {
    opacity: 0.5,
  },
  keyText: {
    fontSize: 28,
    fontWeight: '500',
    color: '#F3F7FF',
  },
  summaryCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#0F1835',
    borderWidth: 1,
    borderColor: '#223B73',
    marginTop: 8,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#AFC0EA',
    marginBottom: 6,
  },
  debitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  debitText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F3F7FF',
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F3F7FF',
  },
  swipeTrack: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 16,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#13224A',
    borderWidth: 1,
    borderColor: '#223B73',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    paddingRight: 16,
  },
  swipeThumb: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#5D8DFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#DCE9FF',
    marginRight: 44,
  },
});
