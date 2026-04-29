import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from '../../components/Button';
import { WALLET_USERNAME_STORAGE_KEY } from '../../context/WalletContext';

export default function ChooseUsernameScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [handle, setHandle] = useState('');

  const canCreate = handle.trim().length > 0;

  const onCreate = async () => {
    if (!canCreate) return;
    await AsyncStorage.setItem(WALLET_USERNAME_STORAGE_KEY, handle.trim());
    router.replace('/onboarding/pin' as Href);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={styles.inner}>
          <View style={styles.top}>
            <Text style={styles.title}>Choose username</Text>
            <Text style={styles.subtitle}>Choose your username</Text>

            <TextInput
              value={handle}
              onChangeText={setHandle}
              placeholder="Username"
              placeholderTextColor="#7D86A8"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
          </View>

          <View style={styles.spacer} />

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            <Button
              title="Create"
              onPress={() => void onCreate()}
              disabled={!canCreate}
              style={styles.createBtn}
              textStyle={styles.createBtnText}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05081A',
  },
  flex: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  top: {
    paddingBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#B7C4E6',
    marginBottom: 24,
  },
  input: {
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#3B82F6',
    backgroundColor: '#0F1835',
    paddingHorizontal: 16,
    fontSize: 17,
    color: '#FFFFFF',
  },
  spacer: {
    flex: 1,
  },
  footer: {
    paddingTop: 12,
  },
  createBtn: {
    backgroundColor: '#FFFFFF',
  },
  createBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
