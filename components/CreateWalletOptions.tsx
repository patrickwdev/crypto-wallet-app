import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Shield, Chrome, Apple, Mail } from 'lucide-react-native';
import { Colors } from '../constants/Colors';

export type CreateWalletNavigatePath =
  | '/onboarding/email'
  | '/onboarding/recovery'
  | '/onboarding/import';

export interface CreateWalletOptionsProps {
  onNavigate: (path: CreateWalletNavigatePath) => void;
  /** Show a pill handle at the top (bottom sheet) */
  showDragHandle?: boolean;
  /** When false, hides the “Create an Account” title and subtitle (e.g. bottom sheet) */
  showAccountIntro?: boolean;
  /** When false, hides the shield badge (e.g. bottom sheet) */
  showBadge?: boolean;
  /** When false, hides “Don’t have an account? Sign up” (e.g. bottom sheet) */
  showBottomSignUpRow?: boolean;
}

export function CreateWalletOptions({
  onNavigate,
  showDragHandle,
  showAccountIntro = true,
  showBadge = true,
  showBottomSignUpRow = true,
}: CreateWalletOptionsProps) {
  return (
    <View style={styles.root}>
      {showDragHandle ? <View style={styles.handle} /> : null}

      {showBadge ? (
        <View style={[styles.badgeWrap, !showAccountIntro && styles.badgeWrapCompact]}>
          <View style={styles.badge}>
            <Shield size={18} color="#FFFFFF" />
          </View>
        </View>
      ) : null}
      {showAccountIntro ? (
        <>
          <Text style={styles.title}>Create an Account</Text>
          <Text style={styles.description}>
            Join foringDoc to access certified{'\n'}doctors anytime, anywhere.
          </Text>
        </>
      ) : null}

      <TouchableOpacity
        style={styles.emailPill}
        onPress={() => onNavigate('/onboarding/recovery')}
        activeOpacity={0.9}
      >
        <Text style={styles.emailPillText}>Create with Secret Recovery Phrase</Text>
      </TouchableOpacity>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerOr}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <TouchableOpacity
        style={styles.emailPill}
        onPress={() => onNavigate('/onboarding/email')}
        activeOpacity={0.9}
      >
        <Mail size={16} color={Colors.text} />
        <Text style={styles.emailPillText}>Sign up with email</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.socialButton} onPress={() => onNavigate('/onboarding/email')}>
        <Chrome size={16} color={Colors.text} />
        <Text style={styles.socialText}>Sign up with Google</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.socialButton} onPress={() => onNavigate('/onboarding/recovery')}>
        <Apple size={16} color={Colors.text} />
        <Text style={styles.socialText}>Sign up with Apple</Text>
      </TouchableOpacity>

      {showBottomSignUpRow ? (
        <View style={styles.bottomRow}>
          <Text style={styles.bottomText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => onNavigate('/onboarding/import')}>
            <Text style={styles.bottomLink}>Sign up</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 32,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D9DEE8',
    marginBottom: 16,
  },
  badgeWrap: {
    alignItems: 'center',
    marginBottom: 10,
  },
  badgeWrapCompact: {
    marginBottom: 4,
  },
  badge: {
    width: 46,
    height: 34,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
  },
  description: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginBottom: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#D9DEE8',
  },
  dividerOr: {
    paddingHorizontal: 14,
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  emailPill: {
    height: 42,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D9DEE8',
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    gap: 8,
  },
  emailPillText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  socialButton: {
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#D9DEE8',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    gap: 8,
  },
  socialText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  bottomRow: {
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  bottomLink: {
    color: '#1294EA',
    fontSize: 12,
    fontWeight: '600',
  },
});
