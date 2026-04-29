import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { ArrowLeft, Bell, ArrowDownToLine, ArrowUpRight, DollarSign, MoreHorizontal, CreditCard, Clock, Search } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

type TokenMeta = {
  name: string;
  symbol: string;
  price: string;
  gain: string;
  gainPct: string;
  position: string;
  value: string;
  return24h: string;
  icon: string;
};

const TOKEN_MAP: Record<string, TokenMeta> = {
  SOL: {
    name: 'Solana',
    symbol: 'SOL',
    price: '193.72',
    gain: '+25.54',
    gainPct: '18.3%',
    position: '84.36',
    value: '$4,596.35',
    return24h: '+20.54',
    icon: 'https://cryptologos.cc/logos/solana-sol-logo.png',
  },
  BTC: {
    name: 'Bitcoin',
    symbol: 'BTC',
    price: '68,442.20',
    gain: '+1,142.81',
    gainPct: '1.69%',
    position: '0.723',
    value: '$52,715.02',
    return24h: '+623.40',
    icon: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
  },
  ETH: {
    name: 'Ethereum',
    symbol: 'ETH',
    price: '3,784.13',
    gain: '+84.25',
    gainPct: '2.28%',
    position: '1.186',
    value: '$4,487.58',
    return24h: '+42.67',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
  },
  USDC: {
    name: 'USD Coin',
    symbol: 'USDC',
    price: '1.00',
    gain: '+0.00',
    gainPct: '0.00%',
    position: '1,200',
    value: '$1,200.00',
    return24h: '+0.00',
    icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png',
  },
  XRP: {
    name: 'XRP',
    symbol: 'XRP',
    price: '0.71',
    gain: '+0.04',
    gainPct: '6.01%',
    position: '624',
    value: '$440.92',
    return24h: '+12.58',
    icon: 'https://cryptologos.cc/logos/xrp-xrp-logo.png',
  },
};

const FALLBACK: TokenMeta = {
  name: 'Token',
  symbol: 'TOKEN',
  price: '0.00',
  gain: '+0.00',
  gainPct: '0.00%',
  position: '0',
  value: '$0.00',
  return24h: '+0.00',
  icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png',
};

export default function TokenDetailScreen() {
  const router = useRouter();
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const key = (symbol || 'TOKEN').toUpperCase();
  const token = TOKEN_MAP[key] ?? { ...FALLBACK, symbol: key, name: key };
  const openReceive = () => router.push(`/receive?symbol=${token.symbol}` as Href);
  const openSend = () => router.push(`/send?symbol=${token.symbol}` as Href);
  const openBuy = () => router.push(`/buy?symbol=${token.symbol}` as Href);
  const openSell = () => router.push(`/swap?symbol=${token.symbol}&mode=sell` as Href);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#101B3D', '#0D1533', '#0A112B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
              <ArrowLeft size={18} color="#8BB3FF" />
            </TouchableOpacity>
            <View style={styles.tokenTitleWrap}>
              <Image source={{ uri: token.icon }} style={styles.tokenIcon} />
              <View>
                <Text style={styles.tokenName}>{token.name}</Text>
                <Text style={styles.tokenSymbol}>{token.symbol}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.iconBtn}>
              <Bell size={17} color="#8BB3FF" />
            </TouchableOpacity>
          </View>

          <Text style={styles.price}>{token.price}</Text>
          <View style={styles.gainRow}>
            <Text style={styles.gainText}>{token.gain}</Text>
            <View style={styles.gainPill}>
              <Text style={styles.gainPct}>{token.gainPct}</Text>
            </View>
          </View>

          <View style={styles.chartArea}>
            <View style={styles.chartLine} />
          </View>

          <View style={styles.rangeRow}>
            {['1H', '1D', '1W', '1M', 'YTD', 'ALL'].map((r) => (
              <Text key={r} style={styles.rangeText}>
                {r}
              </Text>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.actionGrid}>
          <TokenAction icon={<ArrowDownToLine size={16} color="#9FAFFF" />} label="Receive" onPress={openReceive} />
          <TokenAction icon={<ArrowUpRight size={16} color="#9FAFFF" />} label="Send" onPress={openSend} />
          <TokenAction icon={<DollarSign size={16} color="#9FAFFF" />} label="Sell" onPress={openSell} />
          <TokenAction icon={<MoreHorizontal size={16} color="#9FAFFF" />} label="More" />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Your Position</Text>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Balance</Text>
              <Text style={styles.statValue}>{token.position}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Value</Text>
              <Text style={styles.statValue}>{token.value}</Text>
            </View>
          </View>

          <View style={styles.returnRow}>
            <Text style={styles.returnLabel}>24h Return</Text>
            <Text style={styles.returnValue}>{token.return24h}</Text>
          </View>
        </View>

        <View style={styles.ctaRow}>
          <TouchableOpacity style={styles.cta} onPress={openBuy}>
            <Text style={styles.ctaText}>Buy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cta} onPress={openSell}>
            <Text style={styles.ctaText}>Sell</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.bottomItem}>
            <CreditCard size={18} color="#9FAFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomItem}>
            <Clock size={18} color="#7D8AB8" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomItem}>
            <Search size={18} color="#7D8AB8" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TokenAction({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} disabled={!onPress}>
      <View style={styles.actionIcon}>{icon}</View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 24,
    gap: 12,
  },
  hero: {
    borderRadius: 24,
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tokenIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  tokenName: {
    color: '#F3F7FF',
    fontSize: 18,
    fontWeight: '700',
  },
  tokenSymbol: {
    color: '#AFC0EA',
    fontSize: 11,
    fontWeight: '600',
  },
  price: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 4,
  },
  gainRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  gainText: {
    color: '#30B36A',
    fontSize: 22,
    fontWeight: '800',
  },
  gainPill: {
    backgroundColor: 'rgba(48, 179, 106, 0.18)',
    borderColor: 'rgba(48, 179, 106, 0.32)',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  gainPct: {
    color: '#30B36A',
    fontSize: 12,
    fontWeight: '700',
  },
  chartArea: {
    marginTop: 16,
    marginBottom: 12,
    height: 120,
    justifyContent: 'center',
  },
  chartLine: {
    height: 3,
    borderRadius: 2,
    backgroundColor: '#30B36A',
    opacity: 0.8,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  rangeText: {
    color: '#B6C6ED',
    fontSize: 11,
    fontWeight: '700',
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  actionIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#13224A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: '#D5E3FF',
    fontSize: 11,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    padding: 12,
  },
  sectionTitle: {
    color: '#F3F7FF',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#111C3D',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#243A73',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  statLabel: {
    color: '#AFC0EA',
    fontSize: 10,
  },
  statValue: {
    marginTop: 4,
    color: '#F3F7FF',
    fontSize: 20,
    fontWeight: '700',
  },
  returnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111C3D',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#243A73',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  returnLabel: {
    color: '#AFC0EA',
    fontSize: 14,
    fontWeight: '600',
  },
  returnValue: {
    color: '#30B36A',
    fontSize: 18,
    fontWeight: '700',
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cta: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#A5B4FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#1A2450',
    fontSize: 16,
    fontWeight: '800',
  },
  bottomNav: {
    marginTop: 2,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#1A2747',
  },
  bottomItem: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
