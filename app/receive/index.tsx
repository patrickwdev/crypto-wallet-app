import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Copy, Share } from 'lucide-react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '../../components/Button';

export default function ReceiveScreen() {
  const router = useRouter();
  const { symbol } = useLocalSearchParams<{ symbol?: string }>();
  const tokenSymbol = (typeof symbol === 'string' ? symbol : 'SOL').toUpperCase();
  const walletAddress = '8xR2b9qW7...kP4m9';

  const copyAddress = async () => {
    await Clipboard.setStringAsync(walletAddress);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#101B3D', '#0D1533', '#0A112B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
            <ArrowLeft color="#8BB3FF" size={22} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Receive {tokenSymbol}</Text>
          <TouchableOpacity style={styles.iconButton}>
            <Share color="#8BB3FF" size={18} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.qrContainer}>
          <QRCode
            value={walletAddress}
            size={220}
            color="#0F1835"
            backgroundColor="#F3F7FF"
          />
        </View>

        <Text style={styles.warningText}>
          Only send {tokenSymbol} to this address. Sending other tokens may result in permanent loss.
        </Text>

        <View style={styles.addressBox}>
          <Text style={styles.addressText}>{walletAddress}</Text>
          <TouchableOpacity onPress={copyAddress} style={styles.copyIcon}>
            <Copy size={18} color="#8BB3FF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="Share Address" onPress={() => {}} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  hero: {
    borderRadius: 24,
    marginHorizontal: 14,
    marginTop: 4,
    marginBottom: 12,
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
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
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  qrContainer: {
    padding: 14,
    backgroundColor: '#F3F7FF',
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#223B73',
  },
  warningText: {
    color: '#AFC0EA',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1835',
    borderWidth: 1,
    borderColor: '#223B73',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    width: '100%',
  },
  addressText: {
    flex: 1,
    color: '#F3F7FF',
    fontSize: 14,
    fontWeight: '600',
  },
  copyIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#13224A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#223B73',
  },
  footer: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#1A2747',
    backgroundColor: '#05081A',
  },
});
