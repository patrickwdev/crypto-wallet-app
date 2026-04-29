import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as bip39 from 'bip39';
import { BIP32Factory } from 'bip32';
import { derivePath } from 'ed25519-hd-key';
import {
  type Commitment,
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  TransactionInstruction,
  Transaction,
  clusterApiUrl,
  SYSVAR_RENT_PUBKEY,
  sendAndConfirmTransaction,
} from '@solana/web3.js';
import { Contract, HDNodeWallet, JsonRpcProvider, formatUnits, parseUnits } from 'ethers';
import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from '@bitcoinerlab/secp256k1';
import ECPairFactory from 'ecpair';
import { Client as XrplClient, Wallet as XrplWallet } from 'xrpl';

export type Network = 'Mainnet' | 'Devnet';

const WALLET_SOLANA_NETWORK_STORAGE_KEY = 'walletSolanaNetwork';
const WALLET_RECENT_RECIPIENTS_STORAGE_KEY = 'walletRecentRecipients';

export interface DerivedWallets {
  addresses: {
    solana: string;
    ethereum: string;
    bnb: string;
    base: string;
    bitcoin: string;
  };
  signers: {
    solana: Keypair;
    ethereum: HDNodeWallet;
    bnb: HDNodeWallet;
    base: HDNodeWallet;
  };
}

interface SendTokenParams {
  toAddress: string;
  amount: number;
  symbol?: string;
}

type EvmChain = 'ethereum' | 'base' | 'bsc' | 'polygon';
export type WalletTransaction = {
  id: string;
  signature: string;
  blockTime: number | null;
  status: 'pending' | 'confirmed' | 'failed';
  direction: 'sent' | 'received';
  symbol: 'SOL';
  amount: number | null;
  feeSol: number | null;
};

interface WalletContextType {
  isLoggedIn: boolean;
  hasWallet: boolean;
  /** Native SOL for the primary Solana address (on-chain). */
  nativeSolBalance: number;
  /** SOL × USD when a price feed succeeds; null if unavailable (UI can show SOL instead). */
  estimatedBalanceUsd: number | null;
  balanceLoading: boolean;
  refreshBalance: () => Promise<void>;
  getTokenBalance: (symbol: string) => Promise<number>;
  network: Network;
  /** Display name from onboarding; empty if unset. */
  walletUsername: string;
  /** Primary receive address (Solana) shown on home; empty until wallet exists. */
  primaryWalletAddress: string;
  startWalletCreation: () => void;
  prepareImportedWallet: (mnemonic: string) => void;
  getPendingRecoveryPhrase: () => string[];
  confirmRecoveryPhrase: () => void;
  login: () => void;
  logout: () => Promise<void>;
  createWallet: () => Promise<void>;
  getDerivedWallets: () => Promise<DerivedWallets>;
  sendTokens: (params: SendTokenParams) => Promise<string>;
  getRecentRecipients: () => Promise<string[]>;
  getRecentTransactions: (limit?: number) => Promise<WalletTransaction[]>;
  /** Updates cluster and persists to AsyncStorage. */
  setNetwork: (network: Network) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);
const SOLANA_DERIVATION_PATH = "m/44'/501'/0'/0'";
const ETHEREUM_DERIVATION_PATH = "m/44'/60'/0'/0/0";
const BITCOIN_DERIVATION_PATH = "m/84'/0'/0'/0/0";
/** SecureStore key (historical name). Value is the mnemonic string; protection is OS-level via SecureStore only — never AsyncStorage. */
const MNEMONIC_SECURE_STORE_KEY = 'encryptedMnemonic';
const LEGACY_ASYNC_MNEMONIC_KEYS = [MNEMONIC_SECURE_STORE_KEY, 'walletMnemonic'] as const;
/** Persisted when the user completes "Choose username" onboarding. */
export const WALLET_USERNAME_STORAGE_KEY = 'walletUsername';
const WALLET_PRIMARY_ADDRESS_STORAGE_KEY = 'walletPrimaryAddress';
const bip32 = BIP32Factory(ecc);
const ECPair = ECPairFactory(ecc);
const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL');
const USDC_SOLANA_MAINNET_MINT = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
const USDC_SOLANA_DEVNET_MINT = new PublicKey('4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU');
const ERC20_ABI = [
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
] as const;
const XRP_DERIVATION_PATH = "m/44'/144'/0'/0/0";

const EVM_RPC_URLS: Record<EvmChain, { Mainnet: string; Devnet: string }> = {
  ethereum: {
    Mainnet: 'https://ethereum-rpc.publicnode.com',
    Devnet: 'https://ethereum-sepolia-rpc.publicnode.com',
  },
  base: {
    Mainnet: 'https://base-rpc.publicnode.com',
    Devnet: 'https://base-sepolia-rpc.publicnode.com',
  },
  bsc: {
    Mainnet: 'https://bsc-rpc.publicnode.com',
    Devnet: 'https://bsc-testnet-rpc.publicnode.com',
  },
  polygon: {
    Mainnet: 'https://polygon-bor-rpc.publicnode.com',
    Devnet: 'https://polygon-amoy-bor-rpc.publicnode.com',
  },
};

const ERC20_BY_SYMBOL: Record<string, { chain: EvmChain; contract: { Mainnet: string; Devnet: string } }> = {
  USDC: {
    chain: 'base',
    contract: {
      Mainnet: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      Devnet: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
    },
  },
  AERO: {
    chain: 'base',
    contract: {
      Mainnet: '0x940181a94A35A4569E4529A3CDfB74e38FD98631',
      Devnet: '0x0000000000000000000000000000000000000000',
    },
  },
  VIRTUAL: {
    chain: 'base',
    contract: {
      Mainnet: '0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b',
      Devnet: '0x0000000000000000000000000000000000000000',
    },
  },
};

function isEvmAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

function isSolanaAddress(value: string): boolean {
  try {
    void new PublicKey(value.trim());
    return true;
  } catch {
    return false;
  }
}

function isXrpAddress(value: string): boolean {
  return /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(value.trim());
}

function bitcoinAddressForNetwork(net: Network): bitcoin.Network {
  return net === 'Mainnet' ? bitcoin.networks.bitcoin : bitcoin.networks.testnet;
}

function bitcoinDerivationPathForNetwork(net: Network): string {
  return net === 'Mainnet' ? "m/84'/0'/0'/0/0" : "m/84'/1'/0'/0/0";
}

function bitcoinApiBaseUrl(net: Network): string {
  return net === 'Mainnet' ? 'https://blockstream.info/api' : 'https://blockstream.info/testnet/api';
}

function xrpRpcUrl(net: Network): string {
  return net === 'Mainnet' ? 'wss://xrplcluster.com' : 'wss://s.altnet.rippletest.net:51233';
}

function getAssociatedTokenAddress(mint: PublicKey, owner: PublicKey): PublicKey {
  const [associatedAddress] = PublicKey.findProgramAddressSync(
    [owner.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID,
  );
  return associatedAddress;
}

function createAssociatedTokenAccountInstruction(
  payer: PublicKey,
  associatedToken: PublicKey,
  owner: PublicKey,
  mint: PublicKey,
): TransactionInstruction {
  return new TransactionInstruction({
    programId: ASSOCIATED_TOKEN_PROGRAM_ID,
    keys: [
      { pubkey: payer, isSigner: true, isWritable: true },
      { pubkey: associatedToken, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: false, isWritable: false },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
    ],
    data: Buffer.alloc(0),
  });
}

function createTransferCheckedInstruction(
  source: PublicKey,
  mint: PublicKey,
  destination: PublicKey,
  owner: PublicKey,
  amount: bigint,
  decimals: number,
): TransactionInstruction {
  const data = Buffer.alloc(10);
  data.writeUInt8(12, 0); // TransferChecked instruction id
  data.writeBigUInt64LE(amount, 1);
  data.writeUInt8(decimals, 9);
  return new TransactionInstruction({
    programId: TOKEN_PROGRAM_ID,
    keys: [
      { pubkey: source, isSigner: false, isWritable: true },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: destination, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: true, isWritable: false },
    ],
    data,
  });
}

export function shortenWalletAddress(address: string, head = 6, tail = 4): string {
  const trimmed = address.trim();
  if (trimmed.length <= head + tail + 1) return trimmed;
  return `${trimmed.slice(0, head)}...${trimmed.slice(-tail)}`;
}

const secureStoreMnemonicOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
};

/** Recovery phrase persistence: Expo SecureStore only (iOS Keychain / Android Keystore). Never AsyncStorage. */
const mnemonicStorage = {
  async set(value: string) {
    if (!(await SecureStore.isAvailableAsync())) {
      throw new Error(
        'Secure storage is not available on this platform. Persisting a recovery phrase requires the iOS or Android app.',
      );
    }
    await SecureStore.setItemAsync(MNEMONIC_SECURE_STORE_KEY, value, secureStoreMnemonicOptions);
  },
  async get(): Promise<string | null> {
    if (!(await SecureStore.isAvailableAsync())) {
      return null;
    }
    return SecureStore.getItemAsync(MNEMONIC_SECURE_STORE_KEY, secureStoreMnemonicOptions);
  },
  async remove() {
    await AsyncStorage.multiRemove([...LEGACY_ASYNC_MNEMONIC_KEYS]);
    if (!(await SecureStore.isAvailableAsync())) {
      return;
    }
    try {
      await SecureStore.deleteItemAsync(MNEMONIC_SECURE_STORE_KEY, secureStoreMnemonicOptions);
    } catch {
      // Missing entry or unsupported delete — still cleared AsyncStorage above.
    }
  },
};

function deriveEthereumWallet(mnemonic: string) {
  return HDNodeWallet.fromPhrase(mnemonic, undefined, ETHEREUM_DERIVATION_PATH);
}

async function deriveSolanaWallet(mnemonic: string) {
  const seed = await bip39.mnemonicToSeed(mnemonic);
  const derivedSeed = derivePath(SOLANA_DERIVATION_PATH, seed.toString('hex')).key;
  return Keypair.fromSeed(derivedSeed);
}

function solanaRpcEndpoint(net: Network): string {
  return net === 'Mainnet' ? clusterApiUrl('mainnet-beta') : clusterApiUrl('devnet');
}

function evmRpcEndpoint(chain: EvmChain, net: Network): string {
  return EVM_RPC_URLS[chain][net];
}

async function fetchSolanaSpotUsd(): Promise<number | null> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd',
      { headers: { Accept: 'application/json' } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { solana?: { usd?: number } };
    const usd = data.solana?.usd;
    return typeof usd === 'number' && Number.isFinite(usd) ? usd : null;
  } catch {
    return null;
  }
}

async function deriveBitcoinWallet(mnemonic: string) {
  const seed = await bip39.mnemonicToSeed(mnemonic);
  const root = bip32.fromSeed(seed);
  const child = root.derivePath(BITCOIN_DERIVATION_PATH);
  const { address } = bitcoin.payments.p2wpkh({
    pubkey: Buffer.from(child.publicKey),
  });
  if (!address) {
    throw new Error('Failed to derive Bitcoin address');
  }
  return { address };
}

async function deriveBitcoinSigner(mnemonic: string, net: Network) {
  const seed = await bip39.mnemonicToSeed(mnemonic);
  const root = bip32.fromSeed(seed, bitcoinAddressForNetwork(net));
  const child = root.derivePath(bitcoinDerivationPathForNetwork(net));
  if (!child.privateKey) {
    throw new Error('Failed to derive Bitcoin private key');
  }
  const keyPair = ECPair.fromPrivateKey(Buffer.from(child.privateKey), { compressed: true });
  const payment = bitcoin.payments.p2wpkh({
    pubkey: Buffer.from(keyPair.publicKey),
    network: bitcoinAddressForNetwork(net),
  });
  if (!payment.address || !payment.output) {
    throw new Error('Failed to derive Bitcoin segwit address');
  }
  return { keyPair, address: payment.address, outputScript: payment.output };
}

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasWallet, setHasWallet] = useState(false);
  const [network, setNetworkState] = useState<Network>('Mainnet');
  /** False until `checkWalletStatus` reads persisted cluster so balance RPC matches settings. */
  const [networkHydrated, setNetworkHydrated] = useState(false);

  const setNetwork = useCallback((net: Network) => {
    setNetworkState(net);
    void AsyncStorage.setItem(WALLET_SOLANA_NETWORK_STORAGE_KEY, net);
  }, []);
  const [pendingMnemonic, setPendingMnemonic] = useState<string | null>(null);
  const [isRecoveryPhraseConfirmed, setIsRecoveryPhraseConfirmed] = useState(false);
  const [walletUsername, setWalletUsername] = useState('');
  const [primaryWalletAddress, setPrimaryWalletAddress] = useState('');
  const [nativeSolBalance, setNativeSolBalance] = useState(0);
  const [estimatedBalanceUsd, setEstimatedBalanceUsd] = useState<number | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(true);

  const refreshBalance = useCallback(async () => {
    const addr = primaryWalletAddress.trim();
    if (!hasWallet || !addr) {
      setNativeSolBalance(0);
      setEstimatedBalanceUsd(null);
      setBalanceLoading(false);
      return;
    }
    setBalanceLoading(true);
    try {
      const connection = new Connection(solanaRpcEndpoint(network), 'confirmed');
      const publicKey = new PublicKey(addr);
      const lamports = await connection.getBalance(publicKey, 'confirmed');
      const sol = lamports / LAMPORTS_PER_SOL;
      setNativeSolBalance(sol);
      if (network === 'Devnet') {
        setEstimatedBalanceUsd(null);
      } else {
        const spotUsd = await fetchSolanaSpotUsd();
        setEstimatedBalanceUsd(spotUsd != null ? sol * spotUsd : null);
      }
    } catch {
      setNativeSolBalance(0);
      setEstimatedBalanceUsd(null);
    } finally {
      setBalanceLoading(false);
    }
  }, [primaryWalletAddress, network, hasWallet]);

  useEffect(() => {
    checkWalletStatus();
  }, []);

  useEffect(() => {
    if (!networkHydrated) return;
    void refreshBalance();
  }, [refreshBalance, networkHydrated]);

  const loadProfileFromStorage = async () => {
    const [name, storedAddress] = await Promise.all([
      AsyncStorage.getItem(WALLET_USERNAME_STORAGE_KEY),
      AsyncStorage.getItem(WALLET_PRIMARY_ADDRESS_STORAGE_KEY),
    ]);
    setWalletUsername(name?.trim() ?? '');
    const trimmedStored = storedAddress?.trim() ?? '';
    if (trimmedStored) {
      if (trimmedStored.startsWith('0x')) {
        const mnemonic = await mnemonicStorage.get();
        if (mnemonic) {
          try {
            const solanaSigner = await deriveSolanaWallet(mnemonic);
            const sol = solanaSigner.publicKey.toBase58();
            await AsyncStorage.setItem(WALLET_PRIMARY_ADDRESS_STORAGE_KEY, sol);
            setPrimaryWalletAddress(sol);
          } catch {
            setPrimaryWalletAddress(trimmedStored);
          }
        } else {
          setPrimaryWalletAddress(trimmedStored);
        }
      } else {
        setPrimaryWalletAddress(trimmedStored);
      }
      return;
    }
    const mnemonic = await mnemonicStorage.get();
    if (!mnemonic) return;
    try {
      const solanaSigner = await deriveSolanaWallet(mnemonic);
      const sol = solanaSigner.publicKey.toBase58();
      await AsyncStorage.setItem(WALLET_PRIMARY_ADDRESS_STORAGE_KEY, sol);
      setPrimaryWalletAddress(sol);
    } catch {
      // ignore derivation errors on corrupt state
    }
  };

  const checkWalletStatus = async () => {
    try {
      await AsyncStorage.multiRemove([...LEGACY_ASYNC_MNEMONIC_KEYS]);
      const [status, storedNetwork] = await Promise.all([
        AsyncStorage.getItem('hasWallet'),
        AsyncStorage.getItem(WALLET_SOLANA_NETWORK_STORAGE_KEY),
      ]);
      if (storedNetwork === 'Devnet' || storedNetwork === 'Mainnet') {
        setNetworkState(storedNetwork);
      }
      if (status === 'true') {
        setHasWallet(true);
        setIsLoggedIn(true);
        await loadProfileFromStorage();
      }
    } finally {
      setNetworkHydrated(true);
    }
  };

  const login = () => setIsLoggedIn(true);

  const startWalletCreation = () => {
    const mnemonic = bip39.generateMnemonic();
    setPendingMnemonic(mnemonic);
    setIsRecoveryPhraseConfirmed(false);
  };

  const prepareImportedWallet = (mnemonic: string) => {
    const words = mnemonic
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length !== 12) {
      throw new Error('Enter all 12 words of your recovery phrase.');
    }
    const joined = words.join(' ');
    if (!bip39.validateMnemonic(joined)) {
      throw new Error('That recovery phrase is not valid. Check spelling and word order.');
    }
    setPendingMnemonic(joined);
    setIsRecoveryPhraseConfirmed(true);
  };

  const getPendingRecoveryPhrase = () => {
    if (!pendingMnemonic) return [];
    return pendingMnemonic.trim().split(/\s+/);
  };

  const confirmRecoveryPhrase = () => {
    setIsRecoveryPhraseConfirmed(true);
  };

  const logout = async () => {
    setIsLoggedIn(false);
    setHasWallet(false);
    setPendingMnemonic(null);
    setIsRecoveryPhraseConfirmed(false);
    await mnemonicStorage.remove();
    await AsyncStorage.multiRemove([
      'hasWallet',
      WALLET_USERNAME_STORAGE_KEY,
      WALLET_PRIMARY_ADDRESS_STORAGE_KEY,
      WALLET_SOLANA_NETWORK_STORAGE_KEY,
      'walletPublicKey', // legacy cleanup
      'walletSolanaAddress', // legacy cleanup
      'walletEthereumAddress', // legacy cleanup
      'walletBnbAddress', // legacy cleanup
      'walletBaseAddress', // legacy cleanup
      'walletBitcoinAddress', // legacy cleanup
    ]);
    setWalletUsername('');
    setPrimaryWalletAddress('');
    setNativeSolBalance(0);
    setEstimatedBalanceUsd(null);
    setBalanceLoading(false);
    setNetworkState('Mainnet');
  };

  const createWallet = async () => {
    if (!pendingMnemonic || !isRecoveryPhraseConfirmed) {
      throw new Error('Recovery phrase is not ready for wallet creation');
    }
    const mnemonic = pendingMnemonic;

    await AsyncStorage.multiRemove([...LEGACY_ASYNC_MNEMONIC_KEYS]);
    await mnemonicStorage.set(mnemonic);
    await AsyncStorage.setItem('hasWallet', 'true');
    await AsyncStorage.multiRemove([
      'walletPublicKey',
      'walletSolanaAddress',
      'walletEthereumAddress',
      'walletBnbAddress',
      'walletBaseAddress',
      'walletBitcoinAddress',
    ]);

    const solanaSigner = await deriveSolanaWallet(mnemonic);
    const solAddress = solanaSigner.publicKey.toBase58();
    await AsyncStorage.setItem(WALLET_PRIMARY_ADDRESS_STORAGE_KEY, solAddress);
    setPrimaryWalletAddress(solAddress);

    setHasWallet(true);
    setIsLoggedIn(true);
    setPendingMnemonic(null);
    setIsRecoveryPhraseConfirmed(false);
    await loadProfileFromStorage();
  };

  const getDerivedWallets = async (): Promise<DerivedWallets> => {
    const mnemonic = await mnemonicStorage.get();
    if (!mnemonic) {
      throw new Error('No wallet mnemonic found in secure storage');
    }

    const [solanaSigner, ethereumSigner, bitcoinWallet] = await Promise.all([
      deriveSolanaWallet(mnemonic),
      Promise.resolve(deriveEthereumWallet(mnemonic)),
      deriveBitcoinWallet(mnemonic),
    ]);

    return {
      addresses: {
        solana: solanaSigner.publicKey.toBase58(),
        ethereum: ethereumSigner.address,
        bnb: ethereumSigner.address,
        base: ethereumSigner.address,
        bitcoin: bitcoinWallet.address,
      },
      signers: {
        solana: solanaSigner,
        ethereum: ethereumSigner,
        bnb: ethereumSigner,
        base: ethereumSigner,
      },
    };
  };

  const getTokenBalance = useCallback(
    async (symbol: string): Promise<number> => {
      const normalizedSymbol = symbol.trim().toUpperCase();
      if (!hasWallet) return 0;
      try {
        const { addresses, signers } = await getDerivedWallets();

        if (normalizedSymbol === 'SOL') {
          const connection = new Connection(solanaRpcEndpoint(network), 'confirmed');
          const lamports = await connection.getBalance(new PublicKey(addresses.solana), 'confirmed');
          return lamports / LAMPORTS_PER_SOL;
        }

        if (normalizedSymbol === 'ETH' || normalizedSymbol === 'BNB' || normalizedSymbol === 'MATIC') {
          const chain: EvmChain =
            normalizedSymbol === 'ETH' ? 'ethereum' : normalizedSymbol === 'BNB' ? 'bsc' : 'polygon';
          const provider = new JsonRpcProvider(evmRpcEndpoint(chain, network));
          const wei = await provider.getBalance(addresses.ethereum);
          return Number(formatUnits(wei, 18));
        }

        const erc20Config = ERC20_BY_SYMBOL[normalizedSymbol];
        if (erc20Config) {
          const contractAddress = erc20Config.contract[network];
          if (/^0x0{40}$/i.test(contractAddress)) {
            return 0;
          }
          const provider = new JsonRpcProvider(evmRpcEndpoint(erc20Config.chain, network));
          const token = new Contract(contractAddress, ERC20_ABI, provider);
          const [rawBalance, decimals] = await Promise.all([
            token.balanceOf(signers.ethereum.address),
            token.decimals(),
          ]);
          return Number(formatUnits(rawBalance, Number(decimals)));
        }

        if (normalizedSymbol === 'BTC') {
          const mnemonic = await mnemonicStorage.get();
          if (!mnemonic) return 0;
          const { address } = await deriveBitcoinSigner(mnemonic, network);
          const apiBase = bitcoinApiBaseUrl(network);
          const res = await fetch(`${apiBase}/address/${address}/utxo`, { headers: { Accept: 'application/json' } });
          if (!res.ok) return 0;
          const utxos = (await res.json()) as Array<{ value: number }>;
          const sats = utxos.reduce((sum, utxo) => sum + (Number.isFinite(utxo.value) ? utxo.value : 0), 0);
          return sats / 100_000_000;
        }

        if (normalizedSymbol === 'XRP') {
          const mnemonic = await mnemonicStorage.get();
          if (!mnemonic) return 0;
          const wallet = XrplWallet.fromMnemonic(mnemonic, { derivationPath: XRP_DERIVATION_PATH });
          const client = new XrplClient(xrpRpcUrl(network));
          try {
            await client.connect();
            const accountInfo = (await client.request({
              command: 'account_info',
              account: wallet.classicAddress,
              ledger_index: 'validated',
            })) as { result?: { account_data?: { Balance?: string } } };
            const drops = Number(accountInfo.result?.account_data?.Balance ?? '0');
            return Number.isFinite(drops) ? drops / 1_000_000 : 0;
          } catch {
            return 0;
          } finally {
            if (client.isConnected()) {
              await client.disconnect();
            }
          }
        }

        return 0;
      } catch {
        return 0;
      }
    },
    [getDerivedWallets, hasWallet, network],
  );

  const getRecentRecipients = useCallback(async (): Promise<string[]> => {
    try {
      const raw = await AsyncStorage.getItem(WALLET_RECENT_RECIPIENTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    } catch {
      return [];
    }
  }, []);

  const getRecentTransactions = useCallback(
    async (limit = 20): Promise<WalletTransaction[]> => {
      const owner = primaryWalletAddress.trim();
      if (!owner) return [];
      try {
        const ownerKey = new PublicKey(owner);
        const connection = new Connection(solanaRpcEndpoint(network), 'confirmed');
        const signatures = await connection.getSignaturesForAddress(ownerKey, { limit }, 'confirmed');
        const txs = await Promise.all(
          signatures.map(async (item): Promise<WalletTransaction | null> => {
            const parsed = await connection.getParsedTransaction(item.signature, {
              commitment: 'confirmed',
              maxSupportedTransactionVersion: 0,
            });
            const meta = parsed?.meta;
            const accountKeys = parsed?.transaction.message.accountKeys ?? [];
            const ownerIndex = accountKeys.findIndex((k) => k.pubkey.toBase58() === owner);
            let amount: number | null = null;
            let direction: 'sent' | 'received' = 'sent';
            if (ownerIndex >= 0 && meta?.preBalances && meta?.postBalances) {
              const preLamports = meta.preBalances[ownerIndex] ?? 0;
              const postLamports = meta.postBalances[ownerIndex] ?? 0;
              const delta = (postLamports - preLamports) / LAMPORTS_PER_SOL;
              amount = delta;
              direction = delta >= 0 ? 'received' : 'sent';
            }
            return {
              id: item.signature,
              signature: item.signature,
              blockTime: item.blockTime ?? parsed?.blockTime ?? null,
              status: item.err
                ? 'failed'
                : item.confirmationStatus === 'processed'
                  ? 'pending'
                  : 'confirmed',
              direction,
              symbol: 'SOL',
              amount,
              feeSol: meta?.fee != null ? meta.fee / LAMPORTS_PER_SOL : null,
            };
          }),
        );
        return txs.filter((tx): tx is WalletTransaction => tx != null);
      } catch {
        return [];
      }
    },
    [primaryWalletAddress, network],
  );

  const sendTokens = useCallback(
    async ({ toAddress, amount, symbol = 'SOL' }: SendTokenParams): Promise<string> => {
      const normalizedSymbol = symbol.toUpperCase();
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error('Amount must be greater than 0.');
      }
      const to = toAddress.trim();
      if (!to) {
        throw new Error('Enter a recipient wallet address.');
      }

      const { signers } = await getDerivedWallets();
      const commitment: Commitment = 'confirmed';
      const persistRecipient = async () => {
        try {
          const existing = await getRecentRecipients();
          const deduped = [to, ...existing.filter((item) => item.toLowerCase() !== to.toLowerCase())].slice(0, 10);
          await AsyncStorage.setItem(WALLET_RECENT_RECIPIENTS_STORAGE_KEY, JSON.stringify(deduped));
        } catch {
          // Non-fatal UI convenience cache.
        }
      };

      // Solana native SOL transfer.
      if (normalizedSymbol === 'SOL') {
        let recipient: PublicKey;
        try {
          recipient = new PublicKey(to);
        } catch {
          throw new Error('SOL transfers require a valid Solana recipient address.');
        }
        const connection = new Connection(solanaRpcEndpoint(network), commitment);
        const lamports = Math.round(amount * LAMPORTS_PER_SOL);
        if (lamports <= 0) {
          throw new Error('Amount is too small to send.');
        }
        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: signers.solana.publicKey,
            toPubkey: recipient,
            lamports,
          }),
        );
        transaction.feePayer = signers.solana.publicKey;
        const signature = await sendAndConfirmTransaction(connection, transaction, [signers.solana], {
          commitment,
        });
        await persistRecipient();
        await refreshBalance();
        return signature;
      }

      // SPL transfer route for Solana-style recipient addresses.
      if (isSolanaAddress(to) && normalizedSymbol === 'USDC') {
        const connection = new Connection(solanaRpcEndpoint(network), commitment);
        const mint = network === 'Mainnet' ? USDC_SOLANA_MAINNET_MINT : USDC_SOLANA_DEVNET_MINT;
        const decimals = 6;
        const recipientOwner = new PublicKey(to);
        const sourceAta = getAssociatedTokenAddress(mint, signers.solana.publicKey);
        const destinationAta = getAssociatedTokenAddress(mint, recipientOwner);

        const ixs: TransactionInstruction[] = [];
        const destinationAtaAccount = await connection.getAccountInfo(destinationAta, commitment);
        if (!destinationAtaAccount) {
          ixs.push(
            createAssociatedTokenAccountInstruction(
              signers.solana.publicKey,
              destinationAta,
              recipientOwner,
              mint,
            ),
          );
        }

        const rawAmount = parseUnits(amount.toString(), decimals);
        ixs.push(
          createTransferCheckedInstruction(
            sourceAta,
            mint,
            destinationAta,
            signers.solana.publicKey,
            rawAmount,
            decimals,
          ),
        );

        const transaction = new Transaction().add(...ixs);
        transaction.feePayer = signers.solana.publicKey;
        const signature = await sendAndConfirmTransaction(connection, transaction, [signers.solana], {
          commitment,
        });
        await persistRecipient();
        await refreshBalance();
        return signature;
      }

      // EVM route: native coin transfer or ERC20 transfer.
      if (isEvmAddress(to)) {
        const evmWallet = signers.ethereum;

        if (normalizedSymbol === 'ETH' || normalizedSymbol === 'BNB' || normalizedSymbol === 'MATIC') {
          const chain: EvmChain =
            normalizedSymbol === 'ETH' ? 'ethereum' : normalizedSymbol === 'BNB' ? 'bsc' : 'polygon';
          const provider = new JsonRpcProvider(evmRpcEndpoint(chain, network));
          const signer = evmWallet.connect(provider);
          const tx = await signer.sendTransaction({
            to,
            value: parseUnits(amount.toString(), 18),
          });
          const receipt = await tx.wait();
          if (!receipt?.hash) {
            throw new Error('Transfer submitted, but no transaction hash was returned.');
          }
          await persistRecipient();
          return receipt.hash;
        }

        const erc20Config = ERC20_BY_SYMBOL[normalizedSymbol];
        if (erc20Config) {
          const contractAddress = erc20Config.contract[network];
          if (/^0x0{40}$/i.test(contractAddress)) {
            throw new Error(`${normalizedSymbol} is not configured on the selected test network yet.`);
          }
          const provider = new JsonRpcProvider(evmRpcEndpoint(erc20Config.chain, network));
          const signer = evmWallet.connect(provider);
          const token = new Contract(contractAddress, ERC20_ABI, signer);
          const decimals = Number(await token.decimals());
          const tx = await token.transfer(to, parseUnits(amount.toString(), decimals));
          const receipt = await tx.wait();
          if (!receipt?.hash) {
            throw new Error('Transfer submitted, but no transaction hash was returned.');
          }
          await persistRecipient();
          return receipt.hash;
        }
      }

      if (normalizedSymbol === 'BTC') {
        const mnemonic = await mnemonicStorage.get();
        if (!mnemonic) {
          throw new Error('No wallet mnemonic found in secure storage');
        }
        let parsedToScript: Uint8Array;
        try {
          parsedToScript = bitcoin.address.toOutputScript(to, bitcoinAddressForNetwork(network));
        } catch {
          throw new Error('BTC transfers require a valid Bitcoin address for the selected network.');
        }
        if (!parsedToScript) {
          throw new Error('BTC destination address is invalid.');
        }

        const btc = await deriveBitcoinSigner(mnemonic, network);
        const sendSats = Math.round(amount * 100_000_000);
        if (sendSats <= 0) {
          throw new Error('Amount is too small to send.');
        }
        const apiBase = bitcoinApiBaseUrl(network);

        const utxoRes = await fetch(`${apiBase}/address/${btc.address}/utxo`, {
          headers: { Accept: 'application/json' },
        });
        if (!utxoRes.ok) {
          throw new Error('Failed to load Bitcoin UTXOs.');
        }
        const utxos = (await utxoRes.json()) as Array<{ txid: string; vout: number; value: number }>;
        if (!Array.isArray(utxos) || utxos.length === 0) {
          throw new Error('No spendable BTC UTXOs found.');
        }

        const feeRateRes = await fetch(`${apiBase}/fee-estimates`, { headers: { Accept: 'application/json' } });
        const feeRates = feeRateRes.ok
          ? ((await feeRateRes.json()) as Record<string, number>)
          : ({ '1': 5 } as Record<string, number>);
        const feeRate = Number.isFinite(feeRates['1']) ? Math.max(1, Math.ceil(feeRates['1'])) : 5;

        const sorted = [...utxos].sort((a, b) => b.value - a.value);
        const selected: Array<{ txid: string; vout: number; value: number }> = [];
        let selectedValue = 0;
        let fee = 0;
        for (const utxo of sorted) {
          selected.push(utxo);
          selectedValue += utxo.value;
          const estimatedVBytes = 10 + selected.length * 68 + 2 * 31;
          fee = Math.ceil(estimatedVBytes * feeRate);
          if (selectedValue >= sendSats + fee) break;
        }
        if (selectedValue < sendSats + fee) {
          throw new Error('Insufficient BTC balance (including network fee).');
        }

        const psbt = new bitcoin.Psbt({ network: bitcoinAddressForNetwork(network) });
        for (const utxo of selected) {
          psbt.addInput({
            hash: utxo.txid,
            index: utxo.vout,
            witnessUtxo: {
              script: btc.outputScript,
              value: BigInt(utxo.value),
            },
          });
        }

        psbt.addOutput({ address: to, value: BigInt(sendSats) });
        const change = selectedValue - sendSats - fee;
        if (change >= 546) {
          psbt.addOutput({ address: btc.address, value: BigInt(change) });
        }

        selected.forEach((_, index) => psbt.signInput(index, btc.keyPair));
        psbt.finalizeAllInputs();
        const rawHex = psbt.extractTransaction().toHex();

        const broadcastRes = await fetch(`${apiBase}/tx`, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: rawHex,
        });
        if (!broadcastRes.ok) {
          throw new Error('Bitcoin transaction broadcast failed.');
        }
        const txid = (await broadcastRes.text()).trim();
        if (!txid) {
          throw new Error('Bitcoin transaction sent, but txid was not returned.');
        }
        await persistRecipient();
        return txid;
      }

      if (normalizedSymbol === 'XRP') {
        if (!isXrpAddress(to)) {
          throw new Error('XRP transfers require a valid XRP classic address.');
        }
        const mnemonic = await mnemonicStorage.get();
        if (!mnemonic) {
          throw new Error('No wallet mnemonic found in secure storage');
        }
        const wallet = XrplWallet.fromMnemonic(mnemonic, { derivationPath: XRP_DERIVATION_PATH });
        const drops = Math.round(amount * 1_000_000);
        if (drops <= 0) {
          throw new Error('Amount is too small to send.');
        }

        const client = new XrplClient(xrpRpcUrl(network));
        try {
          await client.connect();
          const tx = await client.autofill({
            TransactionType: 'Payment',
            Account: wallet.classicAddress,
            Destination: to,
            Amount: String(drops),
          });
          const signed = wallet.sign(tx);
          const submitResult = await client.submitAndWait(signed.tx_blob);
          const txResult = (submitResult.result as { meta?: { TransactionResult?: string } }).meta?.TransactionResult;
          if (txResult && txResult !== 'tesSUCCESS') {
            throw new Error(`XRP transaction failed: ${txResult}`);
          }
          await persistRecipient();
          return signed.hash;
        } finally {
          if (client.isConnected()) {
            await client.disconnect();
          }
        }
      }

      throw new Error(
        `Unsupported transfer route for ${normalizedSymbol}. Use a valid recipient format for this token.`,
      );
    },
    [getDerivedWallets, network, refreshBalance, getRecentRecipients],
  );

  return (
    <WalletContext.Provider
      value={{
        isLoggedIn,
        hasWallet,
        nativeSolBalance,
        estimatedBalanceUsd,
        balanceLoading,
        refreshBalance,
        getTokenBalance,
        network,
        walletUsername,
        primaryWalletAddress,
        startWalletCreation,
        prepareImportedWallet,
        getPendingRecoveryPhrase,
        confirmRecoveryPhrase,
        login,
        logout,
        createWallet,
        getDerivedWallets,
        sendTokens,
        getRecentRecipients,
        getRecentTransactions,
        setNetwork,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within a WalletProvider');
  return context;
};
