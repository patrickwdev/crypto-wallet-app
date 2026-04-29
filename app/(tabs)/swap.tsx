import React, { useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ChevronDown, MessageCircle, SlidersHorizontal } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BTC_ICON = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png';
const USDC_ICON = 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png';

type TrendRow = {
  id: string;
  name: string;
  period: string;
  value: string;
  change: string;
  up: boolean;
  icon: string;
};

const TRENDING: TrendRow[] = [
  { id: '1', name: 'Venice Token', period: '1y', value: '$260.35M', change: '-2.4%', up: false, icon: USDC_ICON },
  { id: '2', name: 'Aerodrome', period: '10mo', value: '$89.12M', change: '+1.2%', up: true, icon: BTC_ICON },
  { id: '3', name: 'Virtuals Protocol', period: '8mo', value: '$44.00M', change: '-0.8%', up: false, icon: USDC_ICON },
  { id: '4', name: 'BankrCoin', period: '6mo', value: '$12.30M', change: '+5.1%', up: true, icon: BTC_ICON },
  { id: '5', name: 'Zora', period: '4mo', value: '$8.90M', change: '-1.0%', up: false, icon: USDC_ICON },
  { id: '6', name: 'Morpho Token', period: '3mo', value: '$6.20M', change: '+0.3%', up: true, icon: BTC_ICON },
];

const FILTERS = ['Apps', 'Memes', 'Social', 'New'] as const;

export default function SwapScreen() {
  const { symbol, mode } = useLocalSearchParams<{ symbol?: string; mode?: string }>();
  const tokenSymbol = (typeof symbol === 'string' ? symbol : 'BTC').toUpperCase();
  const screenMode = typeof mode === 'string' ? mode : 'swap';
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 12) + 88;
  const [payAmount, setPayAmount] = useState('');
  const [receiveAmount, setReceiveAmount] = useState('');
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('Apps');

  const flip = () => {
    const a = payAmount;
    setPayAmount(receiveAmount);
    setReceiveAmount(a);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={['#101B3D', '#0D1533', '#0A112B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <LinearGradient
                colors={['#5D8DFF', '#8BB3FF', '#7AB8FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              />
              <Text style={styles.headerTitle}>{screenMode === 'sell' ? `Sell ${tokenSymbol}` : 'Swap'}</Text>
            </View>
            <TouchableOpacity hitSlop={12} style={styles.headerIconBtn}>
              <MessageCircle size={20} color="#8BB3FF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.swapCard}>
          <View style={styles.swapRow}>
            <View style={styles.swapLeft}>
              <TextInput
                value={payAmount}
                onChangeText={setPayAmount}
                placeholder="0"
                placeholderTextColor="#7D8AB8"
                keyboardType="decimal-pad"
                style={styles.swapAmount}
              />
              <Text style={styles.swapFiat}>$0 USD</Text>
            </View>
            <View style={styles.swapRight}>
              <View style={styles.tokenBadgeWrap}>
                <Image source={{ uri: BTC_ICON }} style={styles.tokenImg} />
                <View style={styles.chainDot} />
              </View>
              <Text style={styles.tokenBal}>0.00011 {tokenSymbol}</Text>
            </View>
          </View>
        </View>

        <View style={styles.flipWrap}>
          <TouchableOpacity style={styles.flipBtn} onPress={flip} activeOpacity={0.85}>
            <ChevronDown size={20} color="#8BB3FF" />
          </TouchableOpacity>
        </View>

        <View style={styles.swapCard}>
          <View style={styles.swapRow}>
            <View style={styles.swapLeft}>
              <TextInput
                value={receiveAmount}
                onChangeText={setReceiveAmount}
                placeholder="0"
                placeholderTextColor="#7D8AB8"
                keyboardType="decimal-pad"
                style={styles.swapAmount}
              />
              <Text style={styles.swapFiat}>$0 USD</Text>
            </View>
            <View style={styles.swapRight}>
              <View style={styles.tokenBadgeWrap}>
                <Image source={{ uri: USDC_ICON }} style={styles.tokenImg} />
                <View style={styles.chainDot} />
              </View>
              <Text style={styles.tokenBal}>0 USDC</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Trending</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <TouchableOpacity style={styles.filterIconBtn} hitSlop={8}>
            <SlidersHorizontal size={18} color="#AFC0EA" />
          </TouchableOpacity>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[styles.filterPill, activeFilter === f && styles.filterPillActive]}
            >
              <Text style={[styles.filterPillText, activeFilter === f && styles.filterPillTextActive]}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {TRENDING.map((row) => (
          <TouchableOpacity key={row.id} style={styles.trendRow} activeOpacity={0.75}>
            <Image source={{ uri: row.icon }} style={styles.trendIcon} />
            <View style={styles.trendMid}>
              <Text style={styles.trendName}>{row.name}</Text>
              <Text style={styles.trendPeriod}>{row.period}</Text>
            </View>
            <View style={styles.spark} />
            <View style={styles.trendRight}>
              <Text style={styles.trendValue}>{row.value}</Text>
              <Text style={[styles.trendChange, row.up ? styles.trendUp : styles.trendDown]}>
                {row.change}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  scroll: {
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  hero: {
    borderRadius: 24,
    padding: 14,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(147, 177, 255, 0.35)',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapCard: {
    backgroundColor: '#0F1835',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#223B73',
  },
  swapRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  swapLeft: {
    flex: 1,
    minWidth: 0,
  },
  swapAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#F3F7FF',
    padding: 0,
    margin: 0,
  },
  swapFiat: {
    marginTop: 6,
    fontSize: 14,
    color: '#AFC0EA',
    fontWeight: '600',
  },
  swapRight: {
    alignItems: 'flex-end',
    paddingTop: 4,
  },
  tokenBadgeWrap: {
    position: 'relative',
  },
  tokenImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A2C58',
  },
  chainDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 16,
    height: 16,
    borderRadius: 5,
    backgroundColor: '#5D8DFF',
    borderWidth: 2,
    borderColor: '#0F1835',
  },
  tokenBal: {
    marginTop: 8,
    fontSize: 12,
    color: '#B6C6ED',
    fontWeight: '600',
  },
  flipWrap: {
    alignItems: 'center',
    marginVertical: -18,
    zIndex: 2,
  },
  flipBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#13224A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#223B73',
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 14,
  },
  filterIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0F1835',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#223B73',
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#0F1835',
    borderWidth: 1,
    borderColor: '#223B73',
  },
  filterPillActive: {
    backgroundColor: 'rgba(139, 179, 255, 0.22)',
    borderColor: '#4A6BB5',
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#AFC0EA',
  },
  filterPillTextActive: {
    color: '#E8F1FF',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1835',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#223B73',
  },
  trendIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1A2C58',
  },
  trendMid: {
    flex: 1,
    marginLeft: 12,
  },
  trendName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F3F7FF',
  },
  trendPeriod: {
    marginTop: 2,
    fontSize: 11,
    color: '#AFC0EA',
  },
  spark: {
    width: 48,
    height: 22,
    borderRadius: 4,
    backgroundColor: '#1A2C58',
    marginHorizontal: 8,
  },
  trendRight: {
    alignItems: 'flex-end',
  },
  trendValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B6C6ED',
  },
  trendChange: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
  },
  trendUp: {
    color: '#30B36A',
  },
  trendDown: {
    color: '#D46868',
  },
});
