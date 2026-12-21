import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useToast } from '../components/Toast';
import type { LedgerEntry, PlatformActivity } from '../data/demo';
import { PLATFORM } from '../data/demo';
import { shortAddress, uid } from '../lib/format';
import { splitIncome } from '../lib/pension';
import {
  STELLAR_CONFIG,
  claimFaucet as claimFaucetTx,
  connectWallet,
  disconnectWallet,
  getQuote,
  getWorkerState,
  matchFunds,
  payIncome,
  setWorkerRate,
  setWorkerUnlock,
  withdrawFromVault,
  type ChainWorkerState,
  type TxResult,
} from '../lib/stellar';

const ENTRIES_PREFIX = 'pensionrail-live-entries-v1:';
const ACTIVITY_PREFIX = 'pensionrail-live-activity-v1:';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Live local cache is best-effort; chain state remains the source of truth.
  }
}

function entriesKey(address: string) {
  return `${ENTRIES_PREFIX}${address}`;
}

function activityKey(address: string) {
  return `${ACTIVITY_PREFIX}${address}`;
}

interface LivePayResult {
  tx: TxResult;
  matchTx?: TxResult;
  quote: { wallet: number; pension: number };
}

interface WalletContextValue {
  address: string | null;
  connecting: boolean;
  liveState: ChainWorkerState | null;
  liveEntries: LedgerEntry[];
  liveActivity: PlatformActivity[];
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  refresh: () => Promise<void>;
  readWorker: (address: string) => Promise<ChainWorkerState>;
  livePay: (
    worker: string,
    amountCents: number,
    source: string,
    matchCents?: number,
  ) => Promise<LivePayResult>;
  liveMatch: (worker: string, amountCents: number, source: string) => Promise<TxResult>;
  liveWithdraw: (amountCents: number, emergency: boolean) => Promise<TxResult>;
  liveSetRate: (ratePct: number) => Promise<TxResult>;
  liveSetUnlock: (unlockAtMs: number) => Promise<TxResult>;
  claimFaucet: () => Promise<TxResult>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [liveState, setLiveState] = useState<ChainWorkerState | null>(null);
  const [liveEntries, setLiveEntries] = useState<LedgerEntry[]>([]);
  const [liveActivity, setLiveActivity] = useState<PlatformActivity[]>([]);

  const value = useMemo<WalletContextValue>(() => {
    const appendEntry = (worker: string, entry: LedgerEntry) => {
      const existing = readJson<LedgerEntry[]>(entriesKey(worker), []);
      const next = [entry, ...existing];
      writeJson(entriesKey(worker), next);
      if (worker === address) setLiveEntries(next);
    };

    const appendActivity = (item: PlatformActivity) => {
      if (!address) return;
      const existing = readJson<PlatformActivity[]>(activityKey(address), []);
      const next = [item, ...existing].slice(0, 60);
      writeJson(activityKey(address), next);
      setLiveActivity(next);
    };

    const refresh = async () => {
      if (!address) return;
      try {
        const next = await getWorkerState(address);
        setLiveState(next);
      } catch (error) {
        toast(
          error instanceof Error ? error.message : 'Could not read testnet state.',
          'error',
        );
      }
    };

    const connect = async () => {
      setConnecting(true);
      try {
        const nextAddress = await connectWallet();
        setAddress(nextAddress);
        setLiveEntries(readJson<LedgerEntry[]>(entriesKey(nextAddress), []));
        setLiveActivity(readJson<PlatformActivity[]>(activityKey(nextAddress), []));
        const state = await getWorkerState(nextAddress);
        setLiveState(state);
        toast(`Connected testnet wallet ${shortAddress(nextAddress)}.`, 'success');
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Wallet connection was cancelled or failed.';
        toast(message, 'error');
      } finally {
        setConnecting(false);
      }
    };

    const disconnect = async () => {
      await disconnectWallet();
      setAddress(null);
      setLiveState(null);
      setLiveEntries([]);
      setLiveActivity([]);
      toast('Wallet disconnected. Back to demo mode.', 'info');
    };

    const livePay = async (
      worker: string,
      amountCents: number,
      source: string,
      matchCents = 0,
    ): Promise<LivePayResult> => {
      if (!address) throw new Error('Connect a testnet wallet first.');
      if (!Number.isFinite(amountCents) || amountCents <= 0) {
        throw new Error('Enter a payment amount greater than zero.');
      }

      let quote: { wallet: number; pension: number };
      try {
        quote = await getQuote(worker, amountCents);
      } catch {
        const targetState = await getWorkerState(worker);
        quote = splitIncome(amountCents, targetState.rateBps / 100);
      }

      const tx = await payIncome(address, worker, amountCents, source);
      const now = Date.now();
      appendEntry(worker, {
        id: uid('live'),
        type: 'income',
        label: source.trim() || 'Income payment',
        date: now,
        walletDelta: quote.wallet,
        pensionDelta: quote.pension,
        demo: false,
        txHash: tx.hash,
      });
      appendActivity({
        id: uid('act'),
        type: 'income',
        workerId: worker,
        workerName: worker === address ? 'You' : shortAddress(worker),
        amountCents,
        date: now,
        note: source.trim() || 'Income payment',
        txHash: tx.hash,
      });

      let matchTx: TxResult | undefined;
      if (matchCents > 0) {
        try {
          matchTx = await matchFunds(address, worker, matchCents, `${PLATFORM.name} match`);
          appendEntry(worker, {
            id: uid('live'),
            type: 'match',
            label: `${PLATFORM.name} match`,
            date: Date.now(),
            walletDelta: 0,
            pensionDelta: matchCents,
            demo: false,
            txHash: matchTx.hash,
          });
          appendActivity({
            id: uid('act'),
            type: 'match',
            workerId: worker,
            workerName: worker === address ? 'You' : shortAddress(worker),
            amountCents: matchCents,
            date: Date.now(),
            note: `${PLATFORM.name} match`,
            txHash: matchTx.hash,
          });
        } catch (error) {
          await refresh();
          throw new Error(
            `Payment confirmed (${tx.hash}) but the match failed: ${
              error instanceof Error ? error.message : 'unknown error'
            }`,
          );
        }
      }

      await refresh();
      return { tx, matchTx, quote };
    };

    const liveMatch = async (
      worker: string,
      amountCents: number,
      source: string,
    ): Promise<TxResult> => {
      if (!address) throw new Error('Connect a testnet wallet first.');
      if (!Number.isFinite(amountCents) || amountCents <= 0) {
        throw new Error('Enter a match amount greater than zero.');
      }
      const tx = await matchFunds(address, worker, amountCents, source);
      const now = Date.now();
      appendEntry(worker, {
        id: uid('live'),
        type: 'match',
        label: source.trim() || `${PLATFORM.name} match`,
        date: now,
        walletDelta: 0,
        pensionDelta: amountCents,
        demo: false,
        txHash: tx.hash,
      });
      appendActivity({
        id: uid('act'),
        type: 'match',
        workerId: worker,
        workerName: worker === address ? 'You' : shortAddress(worker),
        amountCents,
        date: now,
        note: source.trim() || `${PLATFORM.name} match`,
        txHash: tx.hash,
      });
      await refresh();
      return tx;
    };

    const liveWithdraw = async (amountCents: number, emergency: boolean): Promise<TxResult> => {
      if (!address) throw new Error('Connect a testnet wallet first.');
      if (!Number.isFinite(amountCents) || amountCents <= 0) {
        throw new Error('Enter an amount greater than zero.');
      }
      const tx = await withdrawFromVault(address, amountCents, emergency);
      const penalty = emergency ? Math.round((amountCents * 10) / 100) : 0;
      const net = amountCents - penalty;
      appendEntry(address, {
        id: uid('live'),
        type: emergency ? 'emergency' : 'withdrawal',
        label: emergency ? 'Emergency withdrawal · 10% penalty' : 'Retirement withdrawal',
        date: Date.now(),
        walletDelta: net,
        pensionDelta: -amountCents,
        penalty: emergency ? penalty : undefined,
        demo: false,
        txHash: tx.hash,
      });
      await refresh();
      return tx;
    };

    const liveSetRate = async (ratePct: number): Promise<TxResult> => {
      if (!address) throw new Error('Connect a testnet wallet first.');
      const tx = await setWorkerRate(address, ratePct);
      await refresh();
      return tx;
    };

    const liveSetUnlock = async (unlockAtMs: number): Promise<TxResult> => {
      if (!address) throw new Error('Connect a testnet wallet first.');
      const tx = await setWorkerUnlock(address, unlockAtMs);
      await refresh();
      return tx;
    };

    const claimFaucet = async (): Promise<TxResult> => {
      if (!address) throw new Error('Connect a testnet wallet first.');
      const tx = await claimFaucetTx(address);
      await refresh();
      return tx;
    };

    return {
      address,
      connecting,
      liveState,
      liveEntries,
      liveActivity,
      connect,
      disconnect,
      refresh,
      readWorker: getWorkerState,
      livePay,
      liveMatch,
      liveWithdraw,
      liveSetRate,
      liveSetUnlock,
      claimFaucet,
    };
  }, [address, connecting, liveState, liveEntries, liveActivity, toast]);

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside WalletProvider.');
  return context;
}

export { STELLAR_CONFIG };
