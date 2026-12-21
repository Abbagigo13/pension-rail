import type { Worker } from '../data/demo';

export function workerBalance(worker: Worker): number {
  return worker.entries.reduce((sum, entry) => sum + entry.pensionDelta, 0);
}

export function workerContributed(worker: Worker): number {
  return worker.entries
    .filter((entry) => entry.type === 'income')
    .reduce((sum, entry) => sum + entry.pensionDelta, 0);
}

export function workerMatched(worker: Worker): number {
  return worker.entries
    .filter((entry) => entry.type === 'match')
    .reduce((sum, entry) => sum + entry.pensionDelta, 0);
}

export function workerWithdrawn(worker: Worker): number {
  return worker.entries
    .filter((entry) => entry.type === 'withdrawal' || entry.type === 'emergency')
    .reduce((sum, entry) => sum + Math.abs(entry.pensionDelta), 0);
}

export function workerIncomeRouted(worker: Worker): number {
  return worker.entries
    .filter((entry) => entry.type === 'income')
    .reduce((sum, entry) => sum + entry.walletDelta + entry.pensionDelta, 0);
}

export function splitIncome(amountCents: number, ratePct: number): { wallet: number; pension: number } {
  const safeAmount = Math.max(0, Math.round(amountCents));
  const pension = Math.round((safeAmount * ratePct) / 100);
  return { wallet: safeAmount - pension, pension };
}

export function emergencyPenalty(amountCents: number): { penalty: number; net: number } {
  const penalty = Math.round((Math.max(0, Math.round(amountCents)) * 10) / 100);
  return { penalty, net: Math.max(0, Math.round(amountCents)) - penalty };
}

export function latestEntryDate(worker: Worker): number {
  return worker.entries.reduce((latest, entry) => Math.max(latest, entry.date), 0);
}
