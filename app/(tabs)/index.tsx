import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, RefreshControl } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { ArrowUp, ArrowDown, ArrowLeftRight, DollarSign, Copy, Sparkles, ChevronRight, Wallet, Shield, Settings } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { shortenWalletAddress, useWallet, type WalletTransaction } from '../../context/WalletContext';

type HomeTransactionItem = {
  id: string;
  title: string;
  subtitle: string;
  value: string;
  change: string;
  icon: string;
  symbol?: string;
};

const SOLANA_ICON = 'https://cryptologos.cc/logos/solana-sol-logo.png';

function formatUsd(value: number) {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatSol(sol: number) {
  const max = sol >= 1 ? 4 : 6;
  return `${sol.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: max })} SOL`;
}

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState<HomeTransactionItem[]>([]);
  const {
    nativeSolBalance,
    estimatedBalanceUsd,
    balanceLoading,
    refreshBalance,
    walletUsername,
    primaryWalletAddress,
    network,
    getRecentTransactions,
  } = useWallet();

  useFocusEffect(
    useCallback(() => {
      void Promise.all([refreshBalance(), getRecentTransactions(12).then((txs) => setTransactions(mapHomeTransactions(txs)))]);
    }, [refreshBalance, getRecentTransactions]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refreshBalance(), getRecentTransactions(12).then((txs) => setTransactions(mapHomeTransactions(txs)))]);
    } finally {
      setRefreshing(false);
    }
  }, [refreshBalance, getRecentTransactions]);

  const displayName = walletUsername.trim() || 'My wallet';
  const primaryBalanceLine = balanceLoading
    ? '…'
    : network === 'Devnet'
      ? formatSol(nativeSolBalance)
      : estimatedBalanceUsd != null
        ? formatUsd(estimatedBalanceUsd)
        : formatSol(nativeSolBalance);
  const addressLine =
    primaryWalletAddress.trim().length > 0 ? shortenWalletAddress(primaryWalletAddress) : '—';

  const copyAddress = async () => {
    const full = primaryWalletAddress.trim();
    if (!full) return;
    await Clipboard.setStringAsync(full);
  };
  const openTransaction = (tx: HomeTransactionItem) => {
    const q = [
      `title=${encodeURIComponent(tx.title)}`,
      `subtitle=${encodeURIComponent(tx.subtitle)}`,
      `value=${encodeURIComponent(tx.value)}`,
      `change=${encodeURIComponent(tx.change)}`,
      `icon=${encodeURIComponent(tx.icon)}`,
    ].join('&');
    router.push(`/transaction/${tx.id}?${q}` as Href);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor="#8BB3FF"
            colors={['#8BB3FF']}
          />
        }
      >
        <LinearGradient
          colors={['#101B3D', '#0D1533', '#0A112B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.header}>
            <View style={styles.profileRow}>
              <View style={styles.avatar} />
              <View>
                <Text style={styles.greeting}>Good Afternoon</Text>
                <Text style={styles.username}>{displayName}</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconButton} onPress={() => void copyAddress()}>
                <Copy size={14} color="#8BB3FF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Sparkles size={14} color="#8BB3FF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton} onPress={() => router.push('/settings' as Href)}>
                <Settings size={14} color="#8BB3FF" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.bigBalance}>{primaryBalanceLine}</Text>
          <View style={styles.gainPill}>
            <Text style={styles.gainText}>{network === 'Devnet' ? 'Devnet' : 'Mainnet'}</Text>
          </View>
          <TouchableOpacity onPress={() => void copyAddress()} disabled={!primaryWalletAddress.trim()}>
            <Text style={styles.address}>{addressLine}</Text>
          </TouchableOpacity>

          <View style={styles.actionsContainer}>
            <ActionButton label="Receive" onPress={() => router.push('/receive')}>
              <ArrowDown size={16} color="#8BB3FF" />
            </ActionButton>
            <ActionButton label="Send" onPress={() => router.push('/send')}>
              <ArrowUp size={16} color="#8BB3FF" />
            </ActionButton>
            <ActionButton label="Swap" onPress={() => router.push('/swap')}>
              <ArrowLeftRight size={16} color="#8BB3FF" />
            </ActionButton>
            <ActionButton label="Buy" onPress={() => router.push('/buy' as Href)}>
              <DollarSign size={16} color="#8BB3FF" />
            </ActionButton>
          </View>
        </LinearGradient>

        <LinearGradient
          colors={['#101B3D', '#0D1533', '#0A112B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.accountsSection}
        >
          <TouchableOpacity style={styles.accountsHeader}>
            <Text style={styles.accountsTitle}>Account</Text>
            <ChevronRight size={14} color="#AFC3F8" />
          </TouchableOpacity>

          <View style={styles.accountsGrid}>
            <TouchableOpacity style={styles.accountCard}>
              <View style={styles.accountIconWrap}>
                <Wallet size={12} color="#CAD1F2" />
              </View>
              <Text style={styles.accountName}>Main Wallet</Text>
              <Text style={styles.accountBalance}>$209,847.09</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.accountCard}>
              <View style={[styles.accountIconWrap, styles.accountIconWrapBlue]}>
                <Shield size={12} color="#7AB8FF" />
              </View>
              <Text style={styles.accountName}>DeFi Vault</Text>
              <Text style={styles.accountBalance}>$12,732.09</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.transactionsSection}>
          <View style={styles.transactionsHeader}>
            <Text style={styles.transactionsTitle}>Transactions</Text>
            <View style={styles.filterRow}>
              <TouchableOpacity>
                <Text style={styles.filterText}>All</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tokensPill}>
                <Text style={styles.tokensPillText}>Tokens</Text>
              </TouchableOpacity>
            </View>
          </View>

          {transactions.map((tx) => (
            <TouchableOpacity
              key={tx.id}
              style={styles.txCard}
              onPress={() => openTransaction(tx)}
            >
              <View style={styles.txLeft}>
                <Image source={{ uri: tx.icon }} style={styles.txIcon} />
                <View>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txSubtitle}>{tx.subtitle}</Text>
                </View>
              </View>
              <View style={styles.txRight}>
                <Text style={styles.txValue}>{tx.value}</Text>
                <Text style={[styles.txChange, tx.change.startsWith('-') ? styles.negative : styles.positive]}>
                  {tx.change}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
          {transactions.length === 0 ? (
            <Text style={styles.emptyTxText}>No transactions yet on this network.</Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function mapHomeTransactions(items: WalletTransaction[]): HomeTransactionItem[] {
  return items.map((item) => {
    const date = item.blockTime ? new Date(item.blockTime * 1000) : null;
    const timeLabel = date
      ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase()
      : 'recent';
    const statusLabel = item.status === 'failed' ? 'Failed' : item.direction === 'received' ? 'Received' : 'Sent';
    const amountAbs = Math.abs(item.amount ?? 0);
    const amountFormatted = `${amountAbs.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 6,
    })} ${item.symbol}`;
    const signedAmount = item.amount == null ? `0 ${item.symbol}` : `${item.amount >= 0 ? '+' : '-'}${amountFormatted}`;
    return {
      id: item.id,
      title: 'Solana',
      subtitle: `${timeLabel}  •  ${statusLabel}`,
      value: shortenWalletAddress(item.signature, 8, 6),
      change: signedAmount,
      icon: SOLANA_ICON,
      symbol: item.symbol,
    };
  });
}

function ActionButton({
  children,
  label,
  onPress,
}: {
  children: React.ReactNode;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <View style={styles.actionIcon}>{children}</View>
      <Text style={styles.actionText}>{label}</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1A2A57',
    borderWidth: 1,
    borderColor: 'rgba(147, 177, 255, 0.35)',
  },
  greeting: {
    fontSize: 10,
    color: '#BFD0FF',
  },
  username: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigBalance: {
    color: '#FFFFFF',
    fontSize: 37,
    fontWeight: '800',
    textAlign: 'center',
  },
  gainPill: {
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(139, 179, 255, 0.22)',
    marginTop: 4,
  },
  gainText: {
    color: '#E8F1FF',
    fontSize: 10,
    fontWeight: '700',
  },
  address: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    width: '23%',
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#13224A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowColor: '#1A2D61',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 2,
  },
  actionText: {
    color: '#D5E3FF',
    fontSize: 10,
    fontWeight: '600',
  },
  accountsSection: {
    borderRadius: 14,
    padding: 10,
  },
  accountsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  accountsTitle: {
    color: '#F1F4FF',
    fontSize: 13,
    fontWeight: '700',
  },
  accountsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  accountCard: {
    flex: 1,
    backgroundColor: '#111C3D',
    borderWidth: 1,
    borderColor: '#243A73',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 9,
  },
  accountIconWrap: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#1F335F',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  accountIconWrapBlue: {
    backgroundColor: '#244A8F',
  },
  accountName: {
    color: '#F0F5FF',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  accountBalance: {
    color: '#B6C6ED',
    fontSize: 10,
  },
  transactionsSection: {
    marginTop: 2,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterText: {
    color: '#AFC0EA',
    fontSize: 11,
  },
  tokensPill: {
    backgroundColor: '#1C396F',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tokensPillText: {
    color: '#DCE9FF',
    fontSize: 10,
    fontWeight: '700',
  },
  txCard: {
    backgroundColor: '#0F1835',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#223B73',
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  txIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#1A2C58',
  },
  txTitle: {
    color: '#F3F7FF',
    fontWeight: '700',
    fontSize: 13,
  },
  txSubtitle: {
    color: '#AFC0EA',
    fontSize: 10,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txValue: {
    color: '#F3F7FF',
    fontWeight: '700',
    fontSize: 14,
  },
  txChange: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '700',
  },
  positive: {
    color: '#30B36A',
  },
  negative: {
    color: '#D46868',
  },
  emptyTxText: {
    color: '#AFC0EA',
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 14,
  },
});
