export type EntryType = 'income' | 'match' | 'withdrawal' | 'emergency';

export interface LedgerEntry {
  id: string;
  type: EntryType;
  label: string;
  date: number;
  /** Change to the worker's spendable wallet, in USD cents. */
  walletDelta: number;
  /** Change to the retirement vault, in USD cents. */
  pensionDelta: number;
  /** Penalty retained on an emergency withdrawal, in USD cents. */
  penalty?: number;
  demo: boolean;
  txHash?: string;
}

export interface Worker {
  id: string;
  name: string;
  role: string;
  city: string;
  currency: string;
  fxRate: number;
  ratePct: number;
  unlockAt: number;
  account: string;
  entries: LedgerEntry[];
}

export interface PlatformActivity {
  id: string;
  type: 'income' | 'match';
  workerId: string;
  workerName: string;
  amountCents: number;
  date: number;
  note: string;
  txHash?: string;
}

export interface PlatformInfo {
  name: string;
  tagline: string;
  cities: string;
}

export const FX_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 157,
};

export const FX_NOTE = 'Demo FX rates. Live Reflector fiat oracle is wired on testnet.';

export const PLATFORM: PlatformInfo = {
  name: 'Orbit Couriers',
  tagline: 'Flexible work, funded future.',
  cities: 'Madrid · London · Tokyo · Dublin',
};

const DAY = 24 * 60 * 60 * 1000;

interface IncomeSeed {
  daysAgo: number;
  amountCents: number;
}

function buildWorker(
  base: Omit<Worker, 'entries' | 'unlockAt'>,
  incomes: IncomeSeed[],
  matchPct: number,
  sourceLabel: string,
  lockYears = 5,
): Worker {
  const now = Date.now();
  const entries: LedgerEntry[] = [];

  incomes.forEach((income, index) => {
    const incomeDate = now - income.daysAgo * DAY;
    const contribution = Math.round((income.amountCents * base.ratePct) / 100);
    const walletDelta = income.amountCents - contribution;

    entries.push({
      id: `seed-${base.id}-income-${index}`,
      type: 'income',
      label: sourceLabel,
      date: incomeDate,
      walletDelta,
      pensionDelta: contribution,
      demo: true,
      txHash: `demo-income-${base.id}-${index}`,
    });

    const match = Math.round((income.amountCents * matchPct) / 100);
    if (match > 0) {
      entries.push({
        id: `seed-${base.id}-match-${index}`,
        type: 'match',
        label: `${PLATFORM.name} match`,
        date: incomeDate + 5 * 60 * 1000,
        walletDelta: 0,
        pensionDelta: match,
        demo: true,
        txHash: `demo-match-${base.id}-${index}`,
      });
    }
  });

  entries.sort((a, b) => a.date - b.date);

  return {
    ...base,
    unlockAt: now + lockYears * 365 * DAY,
    entries,
  };
}

export function buildSeed(): { workers: Worker[]; activity: PlatformActivity[] } {
  const workers: Worker[] = [
    buildWorker(
      {
        id: 'amara',
        name: 'Amara Okafor',
        role: 'Delivery rider',
        city: 'Madrid',
        currency: 'EUR',
        fxRate: FX_RATES.EUR,
        ratePct: 5,
        account: 'Demo account · amara',
      },
      [
        { daysAgo: 1, amountCents: 24000 },
        { daysAgo: 3, amountCents: 18000 },
        { daysAgo: 5, amountCents: 26000 },
        { daysAgo: 7, amountCents: 15000 },
        { daysAgo: 9, amountCents: 22000 },
        { daysAgo: 11, amountCents: 19000 },
        { daysAgo: 13, amountCents: 28000 },
        { daysAgo: 15, amountCents: 16000 },
      ],
      2,
      'Orbit Couriers payout',
      5,
    ),
    buildWorker(
      {
        id: 'diego',
        name: 'Diego Santos',
        role: 'Ride-hailing driver',
        city: 'London',
        currency: 'GBP',
        fxRate: FX_RATES.GBP,
        ratePct: 7,
        account: 'Demo account · diego',
      },
      [
        { daysAgo: 2, amountCents: 30000 },
        { daysAgo: 6, amountCents: 22000 },
        { daysAgo: 10, amountCents: 28000 },
      ],
      3,
      'Orbit Couriers payout',
      4,
    ),
    buildWorker(
      {
        id: 'mina',
        name: 'Mina Park',
        role: 'Freelance designer',
        city: 'Tokyo',
        currency: 'JPY',
        fxRate: FX_RATES.JPY,
        ratePct: 8,
        account: 'Demo account · mina',
      },
      [
        { daysAgo: 2, amountCents: 45000 },
        { daysAgo: 8, amountCents: 32000 },
      ],
      2,
      'Studio client payout',
      5,
    ),
    buildWorker(
      {
        id: 'tobi',
        name: 'Tobi Adeyemi',
        role: 'Delivery rider',
        city: 'Dublin',
        currency: 'EUR',
        fxRate: FX_RATES.EUR,
        ratePct: 4,
        account: 'Demo account · tobi',
      },
      [{ daysAgo: 4, amountCents: 18000 }],
      2,
      'Orbit Couriers payout',
      5,
    ),
  ];

  const activity: PlatformActivity[] = workers
    .flatMap((worker) =>
      worker.entries
        .filter((entry) => entry.type === 'income' || entry.type === 'match')
        .map<PlatformActivity>((entry) => ({
          id: `act-${entry.id}`,
          type: entry.type as 'income' | 'match',
          workerId: worker.id,
          workerName: worker.name,
          amountCents:
            entry.type === 'income' ? entry.walletDelta + entry.pensionDelta : entry.pensionDelta,
          date: entry.date,
          note: entry.label,
        })),
    )
    .sort((a, b) => b.date - a.date);

  return { workers, activity };
}

export const QUICK_AMOUNTS = [5000, 10000, 15000, 20000];
