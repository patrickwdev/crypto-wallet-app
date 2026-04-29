import React, { useMemo, useState } from 'react';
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
import { useRouter, type Href } from 'expo-router';
import { Search as SearchIcon, SlidersHorizontal, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BTC_ICON = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png';
const USDC_ICON = 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png';

type AssetRow = {
  id: string;
  name: string;
  symbol: string;
  subtitle: string;
  icon: string;
};

const ASSETS: AssetRow[] = [
  { id: '1', name: 'Bitcoin', symbol: 'BTC', subtitle: 'Layer 1', icon: BTC_ICON },
  { id: '2', name: 'USD Coin', symbol: 'USDC', subtitle: 'Stablecoin', icon: USDC_ICON },
  { id: '3', name: 'Venice Token', symbol: 'VVV', subtitle: 'DeFi', icon: USDC_ICON },
  { id: '4', name: 'Aerodrome', symbol: 'AERO', subtitle: 'DEX', icon: BTC_ICON },
  { id: '5', name: 'Virtuals Protocol', symbol: 'VIRTUAL', subtitle: 'AI', icon: USDC_ICON },
  { id: '6', name: 'Ethereum', symbol: 'ETH', subtitle: 'Layer 1', icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png' },
  { id: '7', name: 'Solana', symbol: 'SOL', subtitle: 'Layer 1', icon: 'https://cryptologos.cc/logos/solana-sol-logo.png' },
];

const FILTERS = ['All', 'Tokens', 'DeFi', 'Memes'] as const;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 12) + 88;
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = ASSETS;
    if (activeFilter === 'Tokens') {
      list = list.filter((a) => ['BTC', 'ETH', 'SOL', 'USDC'].includes(a.symbol));
    } else if (activeFilter === 'DeFi') {
      list = list.filter((a) => a.subtitle === 'DeFi' || a.subtitle === 'DEX');
    } else if (activeFilter === 'Memes') {
      list = list.filter((a) => a.symbol === 'VIRTUAL');
    }
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.symbol.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q)
    );
  }, [query, activeFilter]);

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#101B3D', '#0D1533', '#0A112B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchBar}>
          <SearchIcon size={18} color="#8BB3FF" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tokens, contracts, apps…"
            placeholderTextColor="#7D8AB8"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={10} style={styles.clearBtn}>
              <X size={16} color="#AFC0EA" />
            </TouchableOpacity>
          ) : null}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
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
              <Text style={[styles.filterPillText, activeFilter === f && styles.filterPillTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionLabel}>{query.trim() ? 'Results' : 'Popular'}</Text>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No matches</Text>
            <Text style={styles.emptySubtitle}>Try another name or symbol.</Text>
          </View>
        ) : (
          filtered.map((row) => (
            <TouchableOpacity
              key={row.id}
              style={styles.row}
              activeOpacity={0.75}
              onPress={() => router.push(`/token/${row.symbol}` as Href)}
            >
              <Image source={{ uri: row.icon }} style={styles.rowIcon} />
              <View style={styles.rowMid}>
                <Text style={styles.rowName}>{row.name}</Text>
                <Text style={styles.rowSub}>
                  {row.symbol} · {row.subtitle}
                </Text>
              </View>
              <Text style={styles.rowChevron}>›</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  hero: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(15, 24, 53, 0.95)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#F3F7FF',
    padding: 0,
    margin: 0,
  },
  clearBtn: {
    padding: 4,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 16,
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
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B6C6ED',
    marginBottom: 10,
  },
  row: {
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
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A2C58',
  },
  rowMid: {
    flex: 1,
    marginLeft: 12,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F3F7FF',
  },
  rowSub: {
    marginTop: 2,
    fontSize: 12,
    color: '#AFC0EA',
  },
  rowChevron: {
    fontSize: 22,
    color: '#5A6B9A',
    fontWeight: '300',
  },
  empty: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F3F7FF',
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#AFC0EA',
  },
});
