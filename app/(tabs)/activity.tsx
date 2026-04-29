import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shortenWalletAddress, useWallet, type WalletTransaction } from '../../context/WalletContext';

type ActivityType = 'sent' | 'received' | 'swaps';
type ActivityStatus = 'pending' | 'confirmed' | 'failed';

type ActivityItem = {
  id: string;
  title: string;
  time: string;
  type: ActivityType;
  status: ActivityStatus;
  amount: string;
  value: string;
  date?: Date;
  extra?: string;
};

const FILTERS: Array<{ key: 'all' | ActivityType; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'sent', label: 'Sent' },
  { key: 'received', label: 'Received' },
  { key: 'swaps', label: 'Swaps' },
];

export default function ActivityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 12) + 88;
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | ActivityType>('all');
  const [transactions, setTransactions] = useState<ActivityItem[]>([]);
  const { getRecentTransactions } = useWallet();

  useFocusEffect(
    React.useCallback(() => {
      void getRecentTransactions(30).then((items) => setTransactions(mapActivityItems(items)));
    }, [getRecentTransactions]),
  );

  const now = useMemo(() => new Date(), []);
  const todayItems = useMemo(() => transactions.filter((item) => isSameDay(item.date, now)), [transactions, now]);
  const yesterdayItems = useMemo(
    () => transactions.filter((item) => isSameDay(item.date, new Date(now.getTime() - 24 * 60 * 60 * 1000))),
    [transactions, now],
  );

  const filteredToday = useMemo(
    () => filterActivity(todayItems, activeFilter, query),
    [todayItems, activeFilter, query]
  );
  const filteredYesterday = useMemo(
    () => filterActivity(yesterdayItems, activeFilter, query),
    [yesterdayItems, activeFilter, query]
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#101B3D', '#0D1533', '#0A112B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>History</Text>
            <TouchableOpacity style={styles.filterIconButton}>
              <SlidersHorizontal size={16} color="#8BB3FF" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Search size={16} color="#8BB3FF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search transactions..."
              placeholderTextColor="#7D8AB8"
              value={query}
              onChangeText={setQuery}
            />
          </View>
        </LinearGradient>

        <View style={styles.chipsRow}>
          {FILTERS.map((filter) => {
            const selected = filter.key === activeFilter;
            return (
              <TouchableOpacity
                key={filter.key}
                onPress={() => setActiveFilter(filter.key)}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{filter.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {!!filteredToday.length && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>TODAY</Text>
            {filteredToday.map((item) => (
              <ActivityCard key={item.id} item={item} onPress={() => openTransactionDetail(router, item)} />
            ))}
          </View>
        )}

        {!!filteredYesterday.length && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>YESTERDAY</Text>
            {filteredYesterday.map((item) => (
              <ActivityCard key={item.id} item={item} onPress={() => openTransactionDetail(router, item)} />
            ))}
          </View>
        )}

        {!filteredToday.length && !filteredYesterday.length && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No transactions found</Text>
            <Text style={styles.emptySubtitle}>Try a different search or filter.</Text>
          </View>
        )}

        <Text style={styles.footerNote}>End of recent activity</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function filterActivity(items: ActivityItem[], activeFilter: 'all' | ActivityType, query: string) {
  const normalized = query.trim().toLowerCase();
  return items.filter((item) => {
    if (activeFilter !== 'all' && item.type !== activeFilter) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    return `${item.title} ${item.amount} ${item.value}`.toLowerCase().includes(normalized);
  });
}

function mapActivityItems(items: WalletTransaction[]): ActivityItem[] {
  return items.map((item) => {
    const date = item.blockTime ? new Date(item.blockTime * 1000) : new Date();
    const amountAbs = Math.abs(item.amount ?? 0);
    const amountText = `${amountAbs.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 6,
    })} ${item.symbol}`;
    return {
      id: item.id,
      title: item.direction === 'received' ? `Receive ${item.symbol}` : `Send ${item.symbol}`,
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      type: item.direction,
      status: item.status,
      amount: `${item.direction === 'received' ? '+' : '-'}${amountText}`,
      value: `tx: ${shortenWalletAddress(item.signature, 8, 6)}`,
      date,
    };
  });
}

function isSameDay(a: Date | undefined, b: Date) {
  if (!a) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function ActivityCard({ item, onPress }: { item: ActivityItem; onPress: () => void }) {
  const icon = getActivityIcon(item.type, item.status);
  const statusColor = getStatusColor(item.status);
  const amountColor =
    item.status === 'failed'
      ? '#AFC0EA'
      : item.type === 'received'
        ? '#30B36A'
        : item.type === 'sent'
          ? '#D46868'
          : '#F3F7FF';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.iconBubble}>{icon}</View>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <View style={styles.row}>
          <Text style={styles.cardMeta}>{item.time}</Text>
          <Text style={[styles.status, { color: statusColor }]}> • {item.status.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.rightText}>
        <Text style={[styles.amount, { color: amountColor }]}>{item.amount}</Text>
        <Text style={styles.value}>{item.value}</Text>
        {!!item.extra && <Text style={styles.value}>{item.extra}</Text>}
      </View>
    </TouchableOpacity>
  );
}

function openTransactionDetail(router: ReturnType<typeof useRouter>, item: ActivityItem) {
  const q = [
    `title=${encodeURIComponent(item.title)}`,
    `subtitle=${encodeURIComponent(`${item.time}  •  ${item.status}`)}`,
    `value=${encodeURIComponent(item.value)}`,
    `change=${encodeURIComponent(item.amount)}`,
    `type=${encodeURIComponent(item.type)}`,
    `status=${encodeURIComponent(item.status)}`,
  ].join('&');
  router.push(`/transaction/${item.id}?${q}` as Href);
}

function getActivityIcon(type: ActivityType, status: ActivityStatus) {
  if (status === 'failed') {
    return <X size={16} color="#D46868" />;
  }
  if (type === 'sent') {
    return <ArrowUpRight size={16} color="#8BB3FF" />;
  }
  if (type === 'received') {
    return <ArrowDownLeft size={16} color="#30B36A" />;
  }
  return <ArrowLeftRight size={16} color="#8BB3FF" />;
}

function getStatusColor(status: ActivityStatus) {
  if (status === 'confirmed') {
    return '#30B36A';
  }
  if (status === 'failed') {
    return '#D46868';
  }
  return '#E8B84A';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 4,
    gap: 4,
  },
  hero: {
    borderRadius: 24,
    padding: 14,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  filterIconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(15, 24, 53, 0.95)',
    borderWidth: 1,
    borderColor: '#223B73',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    color: '#F3F7FF',
    fontSize: 14,
    padding: 0,
    margin: 0,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    backgroundColor: '#0F1835',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#223B73',
  },
  chipActive: {
    backgroundColor: 'rgba(139, 179, 255, 0.22)',
    borderColor: '#4A6BB5',
  },
  chipText: {
    color: '#AFC0EA',
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#E8F1FF',
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#B6C6ED',
    fontSize: 11,
    letterSpacing: 1.2,
    marginBottom: 8,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1835',
    borderWidth: 1,
    borderColor: '#223B73',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#13224A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#243A73',
  },
  cardText: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    color: '#F3F7FF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  cardMeta: {
    color: '#AFC0EA',
    fontSize: 10,
  },
  status: {
    fontSize: 10,
    fontWeight: '700',
  },
  rightText: {
    alignItems: 'flex-end',
    maxWidth: '42%',
  },
  amount: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  value: {
    color: '#AFC0EA',
    fontSize: 10,
    textAlign: 'right',
    marginTop: 2,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyTitle: {
    color: '#F3F7FF',
    fontSize: 15,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#AFC0EA',
    marginTop: 6,
    fontSize: 13,
    textAlign: 'center',
  },
  footerNote: {
    color: '#6B7AA8',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 11,
    fontWeight: '600',
  },
});
