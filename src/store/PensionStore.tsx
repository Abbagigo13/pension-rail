import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  buildSeed,
  type LedgerEntry,
  type PlatformActivity,
  type Worker,
} from '../data/demo';
import { emergencyPenalty, splitIncome, workerBalance } from '../lib/pension';
import { uid } from '../lib/format';

const STORAGE_KEY = 'pensionrail-demo-v3';

interface PensionStoreValue {
  workers: Worker[];
  activity: PlatformActivity[];
  getWorker: (id: string) => Worker | undefined;
  updateRate: (workerId: string, ratePct: number) => void;
  updateLock: (workerId: string, durationMs: number) => void;
  sendIncome: (workerId: string, amountCents: number, source: string) => void;
  addMatch: (workerId: string, amountCents: number, note?: string) => void;
  withdraw: (workerId: string, amountCents: number, emergency: boolean) => void;
  resetDemo: () => void;
}

interface PersistedState {
  workers: Worker[];
  activity: PlatformActivity[];
}

const PensionStoreContext = createContext<PensionStoreValue | null>(null);

function loadState(): PersistedState {
  if (typeof window === 'undefined') return buildSeed();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeed();
    const parsed = JSON.parse(raw) as PersistedState;
    if (!Array.isArray(parsed.workers) || !Array.isArray(parsed.activity)) return buildSeed();
    return parsed;
  } catch {
    return buildSeed();
  }
}

export function PensionStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Demo state is best-effort; the app still works in memory.
    }
  }, [state]);

  const value = useMemo<PensionStoreValue>(() => {
    const getWorker = (id: string) => state.workers.find((worker) => worker.id === id);

    const withWorker = (workerId: string, update: (worker: Worker) => Worker) => {
      setState((prev) => ({
        ...prev,
        workers: prev.workers.map((worker) => (worker.id === workerId ? update(worker) : worker)),
      }));
    };

    const pushActivity = (activity: PlatformActivity) => {
      setState((prev) => ({ ...prev, activity: [activity, ...prev.activity].slice(0, 60) }));
    };

    return {
      workers: state.workers,
      activity: state.activity,
      getWorker,

      updateRate: (workerId, ratePct) => {
        const nextRate = Math.min(20, Math.max(1, Math.round(ratePct)));
        withWorker(workerId, (worker) => ({ ...worker, ratePct: nextRate }));
      },

      updateLock: (workerId, durationMs) => {
        const nextUnlock = Date.now() + Math.max(0, durationMs);
        withWorker(workerId, (worker) => ({ ...worker, unlockAt: nextUnlock }));
      },

      sendIncome: (workerId, amountCents, source) => {
        const worker = getWorker(workerId);
        if (!worker) throw new Error('Worker not found.');
        if (!Number.isFinite(amountCents) || amountCents <= 0) {
          throw new Error('Enter a payment amount greater than zero.');
        }

        const amount = Math.round(amountCents);
        const { wallet, pension } = splitIncome(amount, worker.ratePct);
        const entry: LedgerEntry = {
          id: uid('entry'),
          type: 'income',
          label: source.trim() || 'Income payment',
          date: Date.now(),
          walletDelta: wallet,
          pensionDelta: pension,
          demo: true,
          txHash: uid('demo'),
        };

        withWorker(workerId, (current) => ({ ...current, entries: [...current.entries, entry] }));
        pushActivity({
          id: uid('act'),
          type: 'income',
          workerId,
          workerName: worker.name,
          amountCents: amount,
          date: entry.date,
          note: entry.label,
        });
      },

      addMatch: (workerId, amountCents, note) => {
        const worker = getWorker(workerId);
        if (!worker) throw new Error('Worker not found.');
        if (!Number.isFinite(amountCents) || amountCents <= 0) {
          throw new Error('Enter a match amount greater than zero.');
        }

        const amount = Math.round(amountCents);
        const entry: LedgerEntry = {
          id: uid('entry'),
          type: 'match',
          label: note?.trim() || 'Orbit Couriers match',
          date: Date.now(),
          walletDelta: 0,
          pensionDelta: amount,
          demo: true,
          txHash: uid('demo'),
        };

        withWorker(workerId, (current) => ({ ...current, entries: [...current.entries, entry] }));
        pushActivity({
          id: uid('act'),
          type: 'match',
          workerId,
          workerName: worker.name,
          amountCents: amount,
          date: entry.date,
          note: entry.label,
        });
      },

      withdraw: (workerId, amountCents, emergency) => {
        const worker = getWorker(workerId);
        if (!worker) throw new Error('Worker not found.');
        if (!Number.isFinite(amountCents) || amountCents <= 0) {
          throw new Error('Enter an amount greater than zero.');
        }

        const amount = Math.round(amountCents);
        const balance = workerBalance(worker);
        if (amount > balance) {
          throw new Error('Amount is larger than the vault balance.');
        }
        if (!emergency && Date.now() < worker.unlockAt) {
          throw new Error('This vault is still locked. Use an emergency withdrawal instead.');
        }

        const { penalty, net } = emergency ? emergencyPenalty(amount) : { penalty: 0, net: amount };
        const entry: LedgerEntry = {
          id: uid('entry'),
          type: emergency ? 'emergency' : 'withdrawal',
          label: emergency ? 'Emergency withdrawal · 10% penalty' : 'Retirement withdrawal',
          date: Date.now(),
          walletDelta: net,
          pensionDelta: -amount,
          penalty: emergency ? penalty : undefined,
          demo: true,
          txHash: uid('demo'),
        };

        withWorker(workerId, (current) => ({ ...current, entries: [...current.entries, entry] }));
      },

      resetDemo: () => setState(buildSeed()),
    };
  }, [state]);

  return <PensionStoreContext.Provider value={value}>{children}</PensionStoreContext.Provider>;
}

export function usePensionStore(): PensionStoreValue {
  const context = useContext(PensionStoreContext);
  if (!context) {
    throw new Error('usePensionStore must be used inside PensionStoreProvider.');
  }
  return context;
}
