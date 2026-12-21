import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  History,
  Lock,
  LockOpen,
  Plus,
  Settings2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import DashboardHeader from '../components/DashboardHeader';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { usePensionStore } from '../store/PensionStore';
import { useWallet } from '../store/WalletStore';
import { getFiatRate } from '../lib/stellar';
import { useNow } from '../lib/useNow';
import { FX_NOTE, QUICK_AMOUNTS, type EntryType, type Worker } from '../data/demo';
import {
  formatDate,
  formatDateTime,
  formatLocal,
  formatMoney,
  formatPercent,
  shortAddress,
  shortHash,
} from '../lib/format';
import {
  emergencyPenalty,
  splitIncome,
  workerBalance,
  workerContributed,
  workerMatched,
} from '../lib/pension';

const DAY = 24 * 60 * 60 * 1000;

type Filter = 'all' | 'income' | 'match' | 'withdrawals';
type ModalKind = 'income' | 'settings' | 'emergency' | 'withdraw' | null;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'match', label: 'Matches' },
  { value: 'withdrawals', label: 'Withdrawals' },
];

const TYPE_LABEL: Record<EntryType, string> = {
  income: 'Income split',
  match: 'Platform match',
  withdrawal: 'Withdrawal',
  emergency: 'Emergency',
};

const LOCK_OPTIONS = [
  { value: 'keep', label: 'Keep current unlock date', ms: 0 },
  { value: '1m', label: '1 minute (demo shortcut)', ms: 60 * 1000 },
  { value: '30d', label: '30 days', ms: 30 * DAY },
  { value: '1y', label: '1 year', ms: 365 * DAY },
  { value: '5y', label: '5 years', ms: 5 * 365 * DAY },
];

function formatRemaining(ms: number): string {
  if (ms <= 0) return 'Unlocked';
  const days = Math.floor(ms / DAY);
  if (days >= 365) {
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    return `${years}y ${months}m`;
  }
  if (days >= 1) return `${days}d`;
  const hours = Math.floor(ms / (60 * 60 * 1000));
  if (hours >= 1) return `${hours}h`;
  const minutes = Math.floor(ms / (60 * 1000));
  if (minutes >= 1) return `${minutes}m`;
  return `${Math.max(1, Math.floor(ms / 1000))}s`;
}

export default function WorkerDashboard() {
  const { getWorker, sendIncome, updateRate, updateLock, withdraw, resetDemo } = usePensionStore();
  const wallet = useWallet();
  const { toast } = useToast();
  const now = useNow(1000);
  const live = Boolean(wallet.address);
  const demoWorker = getWorker('amara');

  const [filter, setFilter] = useState<Filter>('all');
  const [modal, setModal] = useState<ModalKind>(null);

  const [incomeAmount, setIncomeAmount] = useState('100');
  const [incomeSource, setIncomeSource] = useState('Orbit Couriers payout');
  const [incomeError, setIncomeError] = useState('');

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawError, setWithdrawError] = useState('');

  const [rateDraft, setRateDraft] = useState(5);
  const [lockDraft, setLockDraft] = useState('keep');

  const [monthlyIncome, setMonthlyIncome] = useState(1200);
  const [liveFx, setLiveFx] = useState<{
    rate: number;
    source: 'reflector' | 'demo';
    updatedAt: number | null;
  }>({ rate: 0.92, source: 'demo', updatedAt: null });

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    getFiatRate('EUR')
      .then((result) => {
        if (cancelled) return;
        if (result) {
          setLiveFx({ rate: result.rate, source: 'reflector', updatedAt: result.updatedAt });
        } else {
          setLiveFx({ rate: 0.92, source: 'demo', updatedAt: null });
        }
      })
      .catch(() => {
        if (!cancelled) setLiveFx({ rate: 0.92, source: 'demo', updatedAt: null });
      });
    return () => {
      cancelled = true;
    };
  }, [live]);

  const liveWorker: Worker | null =
    live && wallet.liveState && wallet.address
      ? {
          id: wallet.address,
          name: 'Testnet wallet',
          role: 'Connected worker',
          city: 'Stellar testnet',
          currency: 'EUR',
          fxRate: liveFx.rate,
          ratePct: wallet.liveState.rateBps / 100,
          unlockAt: wallet.liveState.unlockAt,
          account: shortAddress(wallet.address),
          entries: wallet.liveEntries,
        }
      : null;

  const worker = live ? liveWorker : demoWorker;

  if (!worker) {
    return (
      <div className="app-page">
        <DashboardHeader active="worker" accountName={live ? 'Testnet wallet' : 'Worker'} />
        <main className="container dashboard">
          <div className="empty-state">
            <strong>{live ? 'Loading testnet state…' : 'We couldn’t find the demo worker.'}</strong>
            <p>
              {live
                ? 'Reading your vault from Stellar testnet.'
                : 'Reset the local demo data to bring the passbook back.'}
            </p>
            {!live && (
              <button type="button" className="btn btn--primary" onClick={resetDemo}>
                Reset demo data
              </button>
            )}
          </div>
        </main>
      </div>
    );
  }

  const balance = live && wallet.liveState ? wallet.liveState.balance : workerBalance(worker);
  const contributed =
    live && wallet.liveState ? wallet.liveState.contributed : workerContributed(worker);
  const matched = live && wallet.liveState ? wallet.liveState.matched : workerMatched(worker);
  const unlocked = worker.unlockAt > 0 && now >= worker.unlockAt;
  const localBalance = formatLocal(balance, worker.currency, worker.fxRate);
  const sortedEntries = [...worker.entries].sort((a, b) => b.date - a.date);

  const filteredEntries =
    filter === 'all'
      ? sortedEntries
      : filter === 'withdrawals'
        ? sortedEntries.filter(
            (entry) => entry.type === 'withdrawal' || entry.type === 'emergency',
          )
        : sortedEntries.filter((entry) => entry.type === filter);

  const incomeCents = Math.round((Number(incomeAmount) || 0) * 100);
  const incomePreview = splitIncome(incomeCents, worker.ratePct);

  const withdrawCents = Math.round((Number(withdrawAmount) || 0) * 100);
  const isEmergency = modal === 'emergency';
  const emergency = emergencyPenalty(withdrawCents);
  const withdrawNet = isEmergency ? emergency.net : withdrawCents;

  const monthlyContribution = Math.round((monthlyIncome * 100 * worker.ratePct) / 100);
  const monthlyMatch = Math.round((monthlyIncome * 100 * 2) / 100);
  const yearlyTotal = (monthlyContribution + monthlyMatch) * 12;

  const openSettings = () => {
    setRateDraft(Math.min(15, Math.max(1, worker.ratePct)));
    setLockDraft('keep');
    setModal('settings');
  };

  const openIncome = () => {
    setIncomeAmount(live ? '10' : '100');
    setIncomeSource(live ? 'Testnet payout' : 'Orbit Couriers payout');
    setIncomeError('');
    setModal('income');
  };

  const openWithdraw = (kind: 'withdraw' | 'emergency') => {
    setWithdrawAmount('');
    setWithdrawError('');
    setModal(kind);
  };

  const handleIncome = async (event: FormEvent) => {
    event.preventDefault();
    if (!Number.isFinite(Number(incomeAmount)) || incomeCents <= 0) {
      setIncomeError('Enter a payment amount greater than zero.');
      return;
    }
    try {
      if (live) {
        const result = await wallet.livePay(worker.id, incomeCents, incomeSource);
        toast(
          `Testnet payment confirmed: ${formatMoney(incomePreview.pension)} to your vault. Tx ${shortHash(result.tx.hash)}`,
        );
      } else {
        sendIncome(worker.id, incomeCents, incomeSource);
        toast(
          `Payment split recorded: ${formatMoney(incomePreview.pension)} to your vault, ${formatMoney(incomePreview.wallet)} to your wallet.`,
        );
      }
      setModal(null);
    } catch (error) {
      setIncomeError(error instanceof Error ? error.message : 'Could not record the payment.');
    }
  };

  const handleWithdraw = async (event: FormEvent) => {
    event.preventDefault();
    if (!Number.isFinite(Number(withdrawAmount)) || withdrawCents <= 0) {
      setWithdrawError('Enter an amount greater than zero.');
      return;
    }
    if (withdrawCents > balance) {
      setWithdrawError(`You can withdraw up to ${formatMoney(balance)}.`);
      return;
    }
    try {
      if (live) {
        const tx = await wallet.liveWithdraw(withdrawCents, isEmergency);
        toast(
          `${isEmergency ? 'Emergency withdrawal' : 'Withdrawal'} confirmed on testnet: ${formatMoney(withdrawNet)} to your wallet. Tx ${shortHash(tx.hash)}`,
        );
      } else {
        withdraw(worker.id, withdrawCents, isEmergency);
        toast(
          isEmergency
            ? `Emergency withdrawal recorded: ${formatMoney(withdrawNet)} to your wallet.`
            : `Withdrawal recorded: ${formatMoney(withdrawNet)} to your wallet.`,
        );
      }
      setModal(null);
    } catch (error) {
      setWithdrawError(error instanceof Error ? error.message : 'Could not record the withdrawal.');
    }
  };

  const handleSettings = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (live) {
        const hashes: string[] = [];
        if (Math.round(rateDraft * 100) !== wallet.liveState?.rateBps) {
          const tx = await wallet.liveSetRate(rateDraft);
          hashes.push(tx.hash);
        }
        if (lockDraft !== 'keep') {
          const option = LOCK_OPTIONS.find((item) => item.value === lockDraft);
          if (option) {
            const tx = await wallet.liveSetUnlock(Date.now() + option.ms);
            hashes.push(tx.hash);
          }
        }
        toast(
          hashes.length > 0
            ? `Settings updated on testnet. Tx ${hashes.map(shortHash).join(', ')}`
            : 'No settings changed.',
        );
      } else {
        updateRate(worker.id, rateDraft);
        if (lockDraft !== 'keep') {
          const option = LOCK_OPTIONS.find((item) => item.value === lockDraft);
          if (option) updateLock(worker.id, option.ms);
        }
        toast('Passbook settings saved.');
      }
      setModal(null);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not save settings.', 'error');
    }
  };

  const setWithdrawShare = (percent: number) => {
    setWithdrawAmount(((balance * percent) / 100 / 100).toFixed(2));
  };

  const counts: Record<Filter, number> = {
    all: worker.entries.length,
    income: worker.entries.filter((entry) => entry.type === 'income').length,
    match: worker.entries.filter((entry) => entry.type === 'match').length,
    withdrawals: worker.entries.filter(
      (entry) => entry.type === 'withdrawal' || entry.type === 'emergency',
    ).length,
  };

  return (
    <div className="app-page">
      <DashboardHeader
        active="worker"
        accountName={live && wallet.address ? shortAddress(wallet.address) : worker.name}
      />

      <main className="container dashboard">
        <div className="demo-banner">
          <span className="demo-banner__dot" aria-hidden="true" />
          {live
            ? 'Testnet live · wallet connected · unaudited · no real funds · actions broadcast real testnet transactions.'
            : 'Preview build · demo data stored in your browser · no real funds. Soroban contracts are deployed; connect a testnet wallet to go live.'}
        </div>

        <header className="dash-intro">
          <div>
            <p className="eyebrow">Worker passbook</p>
            <h1 className="display">
              {live ? (
                <>
                  Your <em>passbook</em>.
                </>
              ) : (
                <>
                  {worker.name.split(' ')[0]}’s <em>passbook</em>.
                </>
              )}
            </h1>
            <p className="lede">
              {live
                ? 'Connected wallet · Stellar testnet. Every live action is signed by your wallet.'
                : `${worker.role} · ${worker.city}. Every payment through PensionRail leaves a line here.`}
            </p>
          </div>
          <div className="dash-intro__actions">
            <button type="button" className="btn btn--primary" onClick={openIncome}>
              <Plus size={17} aria-hidden="true" /> {live ? 'Send test payment' : 'Simulate income'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={openSettings}>
              <Settings2 size={16} aria-hidden="true" /> Settings
            </button>
          </div>
        </header>

        <section className="worker-grid" aria-label="Passbook summary">
          <article className="passbook passbook--dashboard">
            <span className={`passbook__stamp ${unlocked ? 'passbook__stamp--green' : ''}`} aria-hidden="true">
              {unlocked ? 'Unlocked' : 'Locked'}
            </span>

            <header className="passbook__top">
              <span>PensionRail passbook</span>
              <span>No. 0042</span>
            </header>

            <div className="passbook__holder">
              <div>
                <p className="passbook__name">{worker.name}</p>
                <p className="passbook__role">
                  {worker.role} · {worker.city}
                </p>
              </div>
              <span className="passbook__chip">{live ? 'Testnet live' : 'Demo account'}</span>
            </div>

            <div className="passbook__balance">
              <span className="passbook__label">Retirement vault</span>
              <strong className="passbook__amount">{formatMoney(balance)}</strong>
              <span className="passbook__local">
                ≈ {localBalance}{' '}
                <em>
                  ·{' '}
                  {live
                    ? liveFx.source === 'reflector'
                      ? 'Reflector FX'
                      : 'demo FX fallback'
                    : 'demo FX'}
                </em>
              </span>
            </div>

            <div className="vault-lock">
              <span className={`vault-lock__icon ${unlocked ? 'is-open' : ''}`}>
                {unlocked ? <LockOpen size={17} aria-hidden="true" /> : <Lock size={17} aria-hidden="true" />}
              </span>
              <div>
                <strong>
                  {unlocked
                    ? 'Vault unlocked'
                    : worker.unlockAt > 0
                      ? `Unlocks ${formatDate(worker.unlockAt)}`
                      : 'Unlock date not set'}
                </strong>
                <span>
                  {unlocked
                    ? 'You can make a normal retirement withdrawal now.'
                    : worker.unlockAt > 0
                      ? `Locked for ${formatRemaining(worker.unlockAt - now)} · emergency withdrawal available`
                      : 'Set a retirement date in Settings · emergency withdrawal available'}
                </span>
              </div>
            </div>

            <div className="passbook__stats">
              <div>
                <span>Rate</span>
                <strong>{formatPercent(worker.ratePct)}</strong>
              </div>
              <div>
                <span>Contributed</span>
                <strong>{formatMoney(contributed)}</strong>
              </div>
              <div>
                <span>Matched</span>
                <strong>{formatMoney(matched)}</strong>
              </div>
            </div>

            <footer className="passbook__foot">
              <span>Non-custodial</span>
              <span>Soroban vault</span>
              <span>{live ? 'Testnet live' : 'Demo data'}</span>
            </footer>
          </article>

          <div className="worker-side">
            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-card__label">Contribution rate</span>
                <strong className="stat-card__value">{formatPercent(worker.ratePct)}</strong>
                <span className="stat-card__note">of every payment</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Platform matched</span>
                <strong className="stat-card__value">{formatMoney(matched)}</strong>
                <span className="stat-card__note">from Orbit Couriers</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Total contributed</span>
                <strong className="stat-card__value">{formatMoney(contributed)}</strong>
                <span className="stat-card__note">your slices, summed</span>
              </div>
              <div className="stat-card">
                <span className="stat-card__label">Local value</span>
                <strong className="stat-card__value stat-card__value--small">{localBalance}</strong>
                <span className="stat-card__note">
                  {live
                    ? liveFx.source === 'reflector' && liveFx.updatedAt
                      ? `Reflector fiat oracle · updated ${formatDateTime(liveFx.updatedAt)}`
                      : 'Reflector unavailable · demo FX fallback'
                    : FX_NOTE}
                </span>
              </div>
            </div>

            <div className="action-card">
              <div className="action-card__head">
                <h2>Vault actions</h2>
                <span className="pill pill--quiet">{live ? 'Live' : 'Demo'}</span>
              </div>
              <div className="action-card__buttons">
                <button type="button" className="btn btn--primary btn--block" onClick={openIncome}>
                  <Plus size={17} aria-hidden="true" /> {live ? 'Send test payment' : 'Simulate a payment'}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--block"
                  onClick={() => openWithdraw('withdraw')}
                  disabled={!unlocked || balance <= 0}
                  title={
                    unlocked
                      ? undefined
                      : worker.unlockAt > 0
                        ? `Unlocks ${formatDate(worker.unlockAt)}`
                        : 'Set an unlock date in Settings'
                  }
                >
                  <ArrowDownToLine size={16} aria-hidden="true" /> Withdraw at unlock
                </button>
                <button
                  type="button"
                  className="btn btn--danger-ghost btn--block"
                  onClick={() => openWithdraw('emergency')}
                  disabled={balance <= 0}
                >
                  <AlertTriangle size={16} aria-hidden="true" /> Emergency withdrawal
                </button>
                {live && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--block"
                    onClick={() => {
                      void (async () => {
                        try {
                          const tx = await wallet.claimFaucet();
                          toast(`Claimed 100 test prUSD. Tx ${shortHash(tx.hash)}`);
                        } catch (error) {
                          toast(
                            error instanceof Error ? error.message : 'Could not claim test prUSD.',
                            'error',
                          );
                        }
                      })();
                    }}
                  >
                    <Wallet size={16} aria-hidden="true" /> Get 100 test prUSD
                  </button>
                )}
              </div>
              <p className="action-card__note">
                {live ? (
                  <>
                    Live mode: actions are signed by your wallet and broadcast to Stellar testnet.
                    Income payments need prUSD in your wallet; use the Platform console to pay a
                    worker.
                  </>
                ) : (
                  <>
                    Demo tip: open{' '}
                    <button type="button" className="text-btn" onClick={openSettings}>
                      Settings
                    </button>{' '}
                    and set the unlock date to “1 minute” to test a normal withdrawal.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        <section className="dash-two-col">
          <div className="panel ledger-panel">
            <header className="panel__head">
              <div>
                <p className="eyebrow">Passbook entries</p>
                <h2>Every split, match, and withdrawal.</h2>
              </div>
              <span className="panel__count">{worker.entries.length} entries</span>
            </header>

            <div className="filter-row" role="group" aria-label="Filter passbook entries">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`filter-chip ${filter === item.value ? 'is-active' : ''}`}
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                  <span>{counts[item.value]}</span>
                </button>
              ))}
            </div>

            {filteredEntries.length === 0 ? (
              <div className="empty-state empty-state--compact">
                <History size={22} aria-hidden="true" />
                <strong>No entries in this view yet.</strong>
                <p>
                  {filter === 'withdrawals'
                    ? 'Withdrawals will appear here once you take one out.'
                    : live
                      ? 'Live ledger shows actions from this browser. Full on-chain event history needs an indexer (next).'
                      : 'Simulate a payment or add a match to see a new line in the passbook.'}
                </p>
              </div>
            ) : (
              <div className="ledger">
                {filteredEntries.map((entry) => (
                  <div key={entry.id} className="ledger-row">
                    <div className="ledger-row__date">
                      <span>{formatDate(entry.date)}</span>
                      <em>{formatDateTime(entry.date).split(', ')[1]}</em>
                    </div>
                    <div className="ledger-row__main">
                      <span className={`stamp stamp--${entry.type}`}>{TYPE_LABEL[entry.type]}</span>
                      <p>{entry.label}</p>
                      <span className="ledger-row__meta">
                        {entry.demo ? (
                          'Demo entry · local preview'
                        ) : entry.txHash ? (
                          <a
                            className="tx-link"
                            href={`https://stellar.expert/explorer/testnet/tx/${entry.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Tx · {shortHash(entry.txHash)}
                          </a>
                        ) : (
                          `Tx · ${shortHash(entry.id)}`
                        )}
                      </span>
                    </div>
                    <div className="ledger-row__amounts">
                      <div>
                        <span>Wallet</span>
                        <strong>
                          {entry.walletDelta === 0
                            ? '—'
                            : `${entry.walletDelta > 0 ? '+' : '−'}${formatMoney(Math.abs(entry.walletDelta))}`}
                        </strong>
                      </div>
                      <div>
                        <span>Vault</span>
                        <strong className={entry.pensionDelta < 0 ? 'is-negative' : 'is-positive'}>
                          {entry.pensionDelta === 0
                            ? '—'
                            : `${entry.pensionDelta > 0 ? '+' : '−'}${formatMoney(Math.abs(entry.pensionDelta))}`}
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="panel projection">
            <header className="panel__head">
              <div>
                <p className="eyebrow">Rule of thumb</p>
                <h2>If you keep this up.</h2>
              </div>
              <TrendingUp size={20} aria-hidden="true" />
            </header>
            <p className="projection__copy">
              See what regular payments add up to at your current rate. This counts contributions
              and a 2% platform match only — no investment returns.
            </p>

            <div className="field">
              <div className="field__row">
                <label htmlFor="monthly-income">Average monthly income</label>
                <output htmlFor="monthly-income">{formatMoney(monthlyIncome * 100)}</output>
              </div>
              <input
                id="monthly-income"
                type="range"
                min={200}
                max={5000}
                step={100}
                value={monthlyIncome}
                onChange={(event) => setMonthlyIncome(Number(event.target.value))}
              />
              <div className="range-scale">
                <span>$200</span>
                <span>$5,000</span>
              </div>
            </div>

            <div className="projection__rows">
              {[1, 5, 10].map((years) => (
                <div key={years} className="projection__row">
                  <span>{years === 1 ? '1 year' : `${years} years`}</span>
                  <strong>{formatMoney(yearlyTotal * years)}</strong>
                </div>
              ))}
            </div>
            <p className="projection__fine">
              At {formatPercent(worker.ratePct)} contribution + 2% match, that’s{' '}
              <strong>{formatMoney(monthlyContribution + monthlyMatch)}</strong> a month. Illustrative
              only.
            </p>
            <div className="projection__badge">
              <Wallet size={16} aria-hidden="true" />
              <span>
                Your rate is {formatPercent(worker.ratePct)}. Change it in{' '}
                <button type="button" className="text-btn" onClick={openSettings}>
                  Settings
                </button>
                .
              </span>
            </div>
          </aside>
        </section>
      </main>

      <Modal
        open={modal === 'income'}
        eyebrow={live ? 'Testnet action' : 'Demo action'}
        title={live ? 'Send a test payment to yourself' : 'Simulate an income payment'}
        description={
          live
            ? 'Signed by your wallet. The router splits prUSD into your wallet and pension vault on Stellar testnet.'
            : 'Watch the split happen before the money lands in your wallet.'
        }
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" form="income-form" className="btn btn--primary">
              <Plus size={16} aria-hidden="true" /> {live ? 'Send payment' : 'Add payment'}
            </button>
          </>
        }
      >
        <form id="income-form" className="form" onSubmit={handleIncome}>
          <div className="field">
            <div className="field__row">
              <label htmlFor="income-amount">Payment amount (USD)</label>
              <output htmlFor="income-amount">{formatMoney(incomeCents)}</output>
            </div>
            <input
              id="income-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              value={incomeAmount}
              onChange={(event) => {
                setIncomeAmount(event.target.value);
                setIncomeError('');
              }}
              aria-invalid={Boolean(incomeError)}
              aria-describedby={incomeError ? 'income-error' : undefined}
            />
            <div className="quick-row">
              {QUICK_AMOUNTS.map((cents) => (
                <button
                  key={cents}
                  type="button"
                  className={`quick-chip ${incomeCents === cents ? 'is-active' : ''}`}
                  onClick={() => {
                    setIncomeAmount((cents / 100).toFixed(0));
                    setIncomeError('');
                  }}
                >
                  {formatMoney(cents)}
                </button>
              ))}
            </div>
            {incomeError && (
              <p className="field-error" id="income-error" role="alert">
                {incomeError}
              </p>
            )}
          </div>

          <div className="field">
              <label htmlFor="income-source">Payment source</label>
            <input
              id="income-source"
              type="text"
              value={incomeSource}
              onChange={(event) => setIncomeSource(event.target.value)}
              placeholder={live ? 'e.g. Testnet payout' : 'e.g. Orbit Couriers payout'}
            />
          </div>

          <div className="split-preview">
            <div className="split-preview__head">
              <span>Split preview</span>
              <span className="pill pill--quiet">Rate {formatPercent(worker.ratePct)}</span>
            </div>
            <div className="split-preview__bar" aria-hidden="true">
              <span
                className="split-preview__wallet"
                style={{ width: `${incomeCents > 0 ? (incomePreview.wallet / incomeCents) * 100 : 0}%` }}
              />
              <span
                className="split-preview__pension"
                style={{ width: `${incomeCents > 0 ? (incomePreview.pension / incomeCents) * 100 : 0}%` }}
              />
            </div>
            <dl className="split-preview__rows">
              <div>
                <dt>To your wallet</dt>
                <dd>{formatMoney(incomePreview.wallet)}</dd>
              </div>
              <div>
                <dt>To your pension vault</dt>
                <dd className="is-accent">+{formatMoney(incomePreview.pension)}</dd>
              </div>
              <div className="split-preview__total">
                <dt>New vault balance</dt>
                <dd>{formatMoney(balance + incomePreview.pension)}</dd>
              </div>
            </dl>
          </div>
        </form>
      </Modal>

      <Modal
        open={modal === 'settings'}
        eyebrow="Passbook settings"
        title="Your rate, your rules"
        description={
          live
            ? 'Change how much of each payment goes to your pension. Updates are signed by your wallet and broadcast to Stellar testnet.'
            : 'Change how much of each payment goes to your pension, or reset the demo lock.'
        }
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" form="settings-form" className="btn btn--primary">
              Save changes
            </button>
          </>
        }
      >
        <form id="settings-form" className="form" onSubmit={handleSettings}>
          <div className="field">
            <div className="field__row">
              <label htmlFor="rate-draft">Contribution rate</label>
              <output htmlFor="rate-draft">{formatPercent(rateDraft)}</output>
            </div>
            <input
              id="rate-draft"
              type="range"
              min={1}
              max={15}
              step={1}
              value={rateDraft}
              onChange={(event) => setRateDraft(Number(event.target.value))}
            />
            <div className="range-scale">
              <span>1%</span>
              <span>15%</span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="lock-draft">Retirement unlock date</label>
            <select
              id="lock-draft"
              className="select"
              value={lockDraft}
              onChange={(event) => setLockDraft(event.target.value)}
            >
              {LOCK_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="field-hint">
              Current unlock:{' '}
              {worker.unlockAt > 0 ? formatDate(worker.unlockAt) : 'not set'}. Changing this resets
              the lock from now.
            </p>
          </div>

          <div className="split-preview">
            <div className="split-preview__head">
              <span>New split on a $100 payment</span>
              <span className="pill pill--quiet">{formatPercent(rateDraft)}</span>
            </div>
            <dl className="split-preview__rows">
              <div>
                <dt>To your wallet</dt>
                <dd>{formatMoney(10000 - Math.round((10000 * rateDraft) / 100))}</dd>
              </div>
              <div>
                <dt>To your pension vault</dt>
                <dd className="is-accent">+{formatMoney(Math.round((10000 * rateDraft) / 100))}</dd>
              </div>
            </dl>
          </div>

          {live ? (
            <p className="field-hint">
              Live mode: each changed setting is a separate testnet transaction signed by your
              wallet. “1 minute” is useful for testing normal withdrawals.
            </p>
          ) : (
            <div className="form__foot">
              <button
                type="button"
                className="text-btn text-btn--danger"
                onClick={() => {
                  resetDemo();
                  toast('Demo data reset.', 'info');
                  setModal(null);
                }}
              >
                Reset demo data
              </button>
              <span>Resets balances, entries, and rates in this browser.</span>
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={modal === 'withdraw' || modal === 'emergency'}
        eyebrow={isEmergency ? 'Emergency action' : 'Retirement withdrawal'}
        title={isEmergency ? 'Emergency withdrawal' : 'Withdraw from your vault'}
        description={
          live
            ? isEmergency
              ? 'Signed by your wallet. You receive 90% now; a 10% penalty is retained by the vault rules.'
              : 'Signed by your wallet. Your vault is unlocked; move prUSD from the pension vault to your wallet.'
            : isEmergency
              ? 'You receive 90% now. A 10% penalty is retained by the vault rules.'
              : 'Your vault is unlocked. Move funds from the pension vault to your wallet.'
        }
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button
              type="submit"
              form="withdraw-form"
              className={`btn ${isEmergency ? 'btn--danger' : 'btn--primary'}`}
            >
              {isEmergency ? 'Withdraw 90%' : 'Withdraw'}
            </button>
          </>
        }
      >
        <form id="withdraw-form" className="form" onSubmit={handleWithdraw}>
          <div className="field">
            <div className="field__row">
              <label htmlFor="withdraw-amount">Amount from vault (USD)</label>
              <output htmlFor="withdraw-amount">{formatMoney(withdrawCents)}</output>
            </div>
            <input
              id="withdraw-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              value={withdrawAmount}
              onChange={(event) => {
                setWithdrawAmount(event.target.value);
                setWithdrawError('');
              }}
              aria-invalid={Boolean(withdrawError)}
              aria-describedby={withdrawError ? 'withdraw-error' : undefined}
            />
            <div className="quick-row">
              {[25, 50, 100].map((percent) => (
                <button
                  key={percent}
                  type="button"
                  className="quick-chip"
                  onClick={() => {
                    setWithdrawShare(percent);
                    setWithdrawError('');
                  }}
                >
                  {percent === 100 ? 'All' : `${percent}%`}
                </button>
              ))}
            </div>
            {withdrawError && (
              <p className="field-error" id="withdraw-error" role="alert">
                {withdrawError}
              </p>
            )}
          </div>

          <div className="split-preview">
            <div className="split-preview__head">
              <span>Withdrawal preview</span>
              <span className="pill pill--quiet">Balance {formatMoney(balance)}</span>
            </div>
            <dl className="split-preview__rows">
              <div>
                <dt>From vault</dt>
                <dd>−{formatMoney(withdrawCents)}</dd>
              </div>
              {isEmergency && (
                <div>
                  <dt>Penalty retained (10%)</dt>
                  <dd>−{formatMoney(emergency.penalty)}</dd>
                </div>
              )}
              <div className="split-preview__total">
                <dt>To your wallet</dt>
                <dd>+{formatMoney(withdrawNet)}</dd>
              </div>
            </dl>
          </div>

          <p className="field-hint">
            {live
              ? isEmergency
                ? 'Live mode: this transaction is signed by your wallet and broadcast to Stellar testnet. The 10% penalty stays in the vault penalty pool.'
                : 'Live mode: this transaction is signed by your wallet and broadcast to Stellar testnet.'
              : isEmergency
                ? 'Use this only when you need the money before your unlock date. The 10% penalty is part of the vault rules.'
                : `This is a normal retirement withdrawal. The remaining vault balance stays invested in your pension.`}
          </p>
        </form>
      </Modal>
    </div>
  );
}
