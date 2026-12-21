import { describe, expect, it } from 'vitest';
import type { LedgerEntry, Worker } from '../data/demo';
import {
  emergencyPenalty,
  latestEntryDate,
  splitIncome,
  workerBalance,
  workerContributed,
  workerIncomeRouted,
  workerMatched,
  workerWithdrawn,
} from './pension';

function entry(overrides: Partial<LedgerEntry>): LedgerEntry {
  return {
    id: 'e',
    type: 'income',
    label: 'test',
    date: 0,
    walletDelta: 0,
    pensionDelta: 0,
    demo: true,
    ...overrides,
  };
}

const worker: Worker = {
  id: 'w',
  name: 'Test Worker',
  role: 'Rider',
  city: 'Madrid',
  currency: 'EUR',
  fxRate: 0.92,
  ratePct: 5,
  unlockAt: 0,
  account: 'demo',
  entries: [
    entry({ id: 'i', type: 'income', date: 100, walletDelta: 9500, pensionDelta: 500 }),
    entry({ id: 'm', type: 'match', date: 200, pensionDelta: 200 }),
    entry({ id: 'w', type: 'withdrawal', date: 300, walletDelta: 300, pensionDelta: -300 }),
    entry({
      id: 'e',
      type: 'emergency',
      date: 400,
      walletDelta: 90,
      pensionDelta: -100,
      penalty: 10,
    }),
  ],
};

describe('splitIncome', () => {
  it('splits $100 at 5% into $95 wallet and $5 pension', () => {
    expect(splitIncome(10000, 5)).toEqual({ wallet: 9500, pension: 500 });
  });

  it('rounds the pension slice to the nearest cent and conserves value', () => {
    expect(splitIncome(199, 7)).toEqual({ wallet: 185, pension: 14 });
    expect(splitIncome(1, 5)).toEqual({ wallet: 1, pension: 0 });
  });

  it('handles zero and negative amounts safely', () => {
    expect(splitIncome(0, 5)).toEqual({ wallet: 0, pension: 0 });
    expect(splitIncome(-100, 5)).toEqual({ wallet: 0, pension: 0 });
  });

  it('supports 0% and 100% rates', () => {
    expect(splitIncome(10000, 0)).toEqual({ wallet: 10000, pension: 0 });
    expect(splitIncome(10000, 100)).toEqual({ wallet: 0, pension: 10000 });
  });
});

describe('emergencyPenalty', () => {
  it('retains 10% and returns 90% net', () => {
    expect(emergencyPenalty(10000)).toEqual({ penalty: 1000, net: 9000 });
  });

  it('rounds tiny amounts without negative net', () => {
    expect(emergencyPenalty(1)).toEqual({ penalty: 0, net: 1 });
    expect(emergencyPenalty(999)).toEqual({ penalty: 100, net: 899 });
    expect(emergencyPenalty(0)).toEqual({ penalty: 0, net: 0 });
  });
});

describe('worker aggregates', () => {
  it('derives balance, contributed, matched, withdrawn, and routed income', () => {
    expect(workerBalance(worker)).toBe(300);
    expect(workerContributed(worker)).toBe(500);
    expect(workerMatched(worker)).toBe(200);
    expect(workerWithdrawn(worker)).toBe(400);
    expect(workerIncomeRouted(worker)).toBe(10000);
  });

  it('returns the latest entry date', () => {
    expect(latestEntryDate(worker)).toBe(400);
    expect(latestEntryDate({ ...worker, entries: [] })).toBe(0);
  });
});
