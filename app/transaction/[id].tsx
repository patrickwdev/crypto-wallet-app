import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle2, CircleAlert, Clock3 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function TransactionDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    subtitle?: string;
    value?: string;
    change?: string;
    icon?: string;
    status?: string;
  }>();

  const title = normalizeParam(params.title, 'Transaction');
  const subtitle = normalizeParam(params.subtitle, 'Recent activity');
  const value = normalizeParam(params.value, '$0.00');
  const change = normalizeParam(params.change, '0');
  const id = normalizeParam(params.id, 'tx');
  const icon = normalizeParam(params.icon, '');
  const status = normalizeParam(params.status, change.startsWith('+') ? 'confirmed' : 'pending').toLowerCase();

  const statusColor = status === 'failed' ? '#D46868' : status === 'confirmed' ? '#30B36A' : '#E8B84A';
  const statusIcon =
    status === 'failed' ? <CircleAlert size={16} color={statusColor} /> : status === 'confirmed' ? <CheckCircle2 size={16} color={statusColor} /> : <Clock3 size={16} color={statusColor} />;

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
            <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
              <ArrowLeft size={18} color="#8BB3FF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Transaction</Text>
            <View style={styles.headerSpacer} />
          </View>
          <Text style={styles.amount}>{value}</Text>
          <Text style={[styles.change, change.startsWith('-') ? styles.negative : styles.positive]}>{change}</Text>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.rowHead}>
            {icon ? <Image source={{ uri: icon }} style={styles.icon} /> : <View style={styles.iconFallback} />}
            <View style={styles.rowMain}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <DetailRow label="Status" value={status.toUpperCase()} valueColor={statusColor} leftIcon={statusIcon} />
          <DetailRow label="Transaction ID" value={id} />
          <DetailRow label="Network Fee" value="0.000005" />
          <DetailRow label="Date" value={new Date().toLocaleString()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  valueColor,
  leftIcon,
}: {
  label: string;
  value: string;
  valueColor?: string;
  leftIcon?: React.ReactNode;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <View style={styles.detailRight}>
        {leftIcon}
        <Text style={[styles.detailValue, valueColor ? { color: valueColor } : undefined]}>{value}</Text>
      </View>
    </View>
  );
}

function normalizeParam(value: string | string[] | undefined, fallback: string) {
  if (Array.isArray(value)) return value[0] ?? fallback;
  return value ?? fallback;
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
    marginBottom: 14,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 179, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 32,
    height: 32,
  },
  amount: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
  },
  change: {
    marginTop: 4,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
  },
  positive: {
    color: '#30B36A',
  },
  negative: {
    color: '#D46868',
  },
  card: {
    backgroundColor: '#0F1835',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#223B73',
    padding: 12,
  },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowMain: {
    flex: 1,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1A2C58',
  },
  iconFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1A2C58',
  },
  title: {
    color: '#F3F7FF',
    fontSize: 15,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 2,
    color: '#AFC0EA',
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: '#223B73',
    marginVertical: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    color: '#B6C6ED',
    fontSize: 12,
    fontWeight: '600',
  },
  detailRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '60%',
  },
  detailValue: {
    color: '#F3F7FF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
});
