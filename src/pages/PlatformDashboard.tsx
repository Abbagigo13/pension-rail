import { useState, type FormEvent } from 'react';
import { Gift, History, Plus, Route, Users, Wallet } from 'lucide-react';
import DashboardHeader from '../components/DashboardHeader';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { usePensionStore } from '../store/PensionStore';
import { useWallet } from '../store/WalletStore';
import LivePlatformConsole from './LivePlatformConsole';
import { PLATFORM, QUICK_AMOUNTS } from '../data/demo';
import {
  formatDate,
  formatDateTime,
  formatLocal,
  formatMoney,
  formatPercent,
  initials,
} from '../lib/format';
import {
  latestEntryDate,
  splitIncome,
  workerBalance,
  workerContributed,
  workerIncomeRouted,
  workerMatched,
} from '../lib/pension';

type ModalKind = 'pay' | 'match' | null;

export default function PlatformDashboard() {
  const { workers, activity, sendIncome, addMatch, resetDemo } = usePensionStore();
  const wallet = useWallet();
  const { toast } = useToast();

  const [modal, setModal] = useState<ModalKind>(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState(workers[0]?.id ?? '');

  const [payAmount, setPayAmount] = useState('100');
  const [paySource, setPaySource] = useState(`${PLATFORM.name} payout`);
  const [payMatch, setPayMatch] = useState(true);
  const [payError, setPayError] = useState('');

  const [matchAmount, setMatchAmount] = useState('10');
  const [matchError, setMatchError] = useState('');

  if (wallet.address) {
    return <LivePlatformConsole />;
  }

  const selectedWorker = workers.find((worker) => worker.id === selectedWorkerId) ?? workers[0];

  const totalRouted = workers.reduce((sum, worker) => sum + workerIncomeRouted(worker), 0);
  const totalContributed = workers.reduce((sum, worker) => sum + workerContributed(worker), 0);
  const totalMatched = workers.reduce((sum, worker) => sum + workerMatched(worker), 0);

  const payCents = Math.round((Number(payAmount) || 0) * 100);
  const paySplit = splitIncome(payCents, selectedWorker?.ratePct ?? 5);
  const payMatchCents = payMatch ? Math.round((payCents * 2) / 100) : 0;

  const matchCents = Math.round((Number(matchAmount) || 0) * 100);

  const openPay = (workerId: string) => {
    setSelectedWorkerId(workerId);
    setPayAmount('100');
    setPaySource(`${PLATFORM.name} payout`);
    setPayMatch(true);
    setPayError('');
    setModal('pay');
  };

  const openMatch = (workerId: string) => {
    setSelectedWorkerId(workerId);
    setMatchAmount('10');
    setMatchError('');
    setModal('match');
  };

  const handlePay = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedWorker) return;
    if (!Number.isFinite(Number(payAmount)) || payCents <= 0) {
      setPayError('Enter a payment amount greater than zero.');
      return;
    }
    try {
      sendIncome(selectedWorker.id, payCents, paySource);
      if (payMatch && payMatchCents > 0) {
        addMatch(selectedWorker.id, payMatchCents, `${PLATFORM.name} match`);
      }
      toast(
        `Paid ${selectedWorker.name.split(' ')[0]} ${formatMoney(payCents)} — ${formatMoney(
          paySplit.pension + payMatchCents,
        )} went to their vault.`,
      );
      setModal(null);
    } catch (error) {
      setPayError(error instanceof Error ? error.message : 'Could not send the payment.');
    }
  };

  const handleMatch = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedWorker) return;
    if (!Number.isFinite(Number(matchAmount)) || matchCents <= 0) {
      setMatchError('Enter a match amount greater than zero.');
      return;
    }
    try {
      addMatch(selectedWorker.id, matchCents, `${PLATFORM.name} match`);
      toast(`Added a ${formatMoney(matchCents)} match to ${selectedWorker.name.split(' ')[0]}’s vault.`);
      setModal(null);
    } catch (error) {
      setMatchError(error instanceof Error ? error.message : 'Could not add the match.');
    }
  };

  return (
    <div className="app-page">
      <DashboardHeader active="platform" accountName={PLATFORM.name} />

      <main className="container dashboard">
        <div className="demo-banner">
          <span className="demo-banner__dot" aria-hidden="true" />
          Preview build · demo data stored in your browser · no real funds. Soroban contracts are
          deployed; connect a testnet wallet to go live.
        </div>

        <header className="dash-intro">
          <div>
            <p className="eyebrow">Platform console</p>
            <h1 className="display">
              Pay your workers. <em>Fund</em> their future.
            </h1>
            <p className="lede">
              {PLATFORM.name} · {PLATFORM.tagline} Route payouts through PensionRail and add a match
              to every worker’s vault.
            </p>
          </div>
          <div className="dash-intro__actions">
            {workers[0] && (
              <button type="button" className="btn btn--primary" onClick={() => openPay(workers[0].id)}>
                <Plus size={17} aria-hidden="true" /> Pay a worker
              </button>
            )}
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                resetDemo();
                toast('Demo data reset.', 'info');
              }}
            >
              Reset demo data
            </button>
          </div>
        </header>

        <section className="stat-grid stat-grid--4" aria-label="Platform totals">
          <div className="stat-card">
            <span className="stat-card__icon">
              <Users size={17} aria-hidden="true" />
            </span>
            <span className="stat-card__label">Workers enrolled</span>
            <strong className="stat-card__value">{workers.length}</strong>
            <span className="stat-card__note">in this demo cohort</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__icon">
              <Route size={17} aria-hidden="true" />
            </span>
            <span className="stat-card__label">Income routed</span>
            <strong className="stat-card__value">{formatMoney(totalRouted)}</strong>
            <span className="stat-card__note">through PensionRail</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__icon">
              <Wallet size={17} aria-hidden="true" />
            </span>
            <span className="stat-card__label">Pension contributions</span>
            <strong className="stat-card__value">{formatMoney(totalContributed)}</strong>
            <span className="stat-card__note">worker slices</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__icon">
              <Gift size={17} aria-hidden="true" />
            </span>
            <span className="stat-card__label">Platform matched</span>
            <strong className="stat-card__value">{formatMoney(totalMatched)}</strong>
            <span className="stat-card__note">from {PLATFORM.name}</span>
          </div>
        </section>

        <section className="platform-grid">
          <div className="panel worker-panel">
            <header className="panel__head">
              <div>
                <p className="eyebrow">Enrolled workers</p>
                <h2>Pay, match, and keep their passbook moving.</h2>
              </div>
              <span className="panel__count">{workers.length} workers</span>
            </header>

            {workers.length === 0 ? (
              <div className="empty-state empty-state--compact">
                <Users size={22} aria-hidden="true" />
                <strong>No workers enrolled.</strong>
                <p>Reset the demo data to bring the sample cohort back.</p>
              </div>
            ) : (
              <div className="worker-list">
                {workers.map((worker) => {
                  const balance = workerBalance(worker);
                  const local = formatLocal(balance, worker.currency, worker.fxRate);
                  const lastDate = latestEntryDate(worker);
                  return (
                    <div key={worker.id} className="worker-row">
                      <div className="worker-row__identity">
                        <span className="avatar" aria-hidden="true">
                          {initials(worker.name)}
                        </span>
                        <div>
                          <strong>{worker.name}</strong>
                          <span>
                            {worker.role} · {worker.city}
                          </span>
                        </div>
                      </div>
                      <div className="worker-row__vault">
                        <span>Vault balance</span>
                        <strong>{formatMoney(balance)}</strong>
                        <em>
                          ≈ {local} · {worker.currency}
                        </em>
                      </div>
                      <div className="worker-row__rate">
                        <span>Rate</span>
                        <strong>{formatPercent(worker.ratePct)}</strong>
                        <em>{lastDate ? formatDate(lastDate) : 'No entries yet'}</em>
                      </div>
                      <div className="worker-row__actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => openPay(worker.id)}
                        >
                          Pay income
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => openMatch(worker.id)}
                        >
                          Add match
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="panel activity-panel">
            <header className="panel__head">
              <div>
                <p className="eyebrow">Recent activity</p>
                <h2>What just moved.</h2>
              </div>
              <History size={20} aria-hidden="true" />
            </header>

            {activity.length === 0 ? (
              <div className="empty-state empty-state--compact">
                <History size={22} aria-hidden="true" />
                <strong>No activity yet.</strong>
                <p>Send a payment or add a match to see it here.</p>
              </div>
            ) : (
              <div className="activity-list">
                {activity.slice(0, 8).map((item) => (
                  <div key={item.id} className="activity-row">
                    <span className={`type-mark type-mark--${item.type}`} aria-hidden="true" />
                    <div className="activity-row__main">
                      <div>
                        <strong>{item.workerName}</strong>
                        <span className={`stamp stamp--${item.type}`}>
                          {item.type === 'income' ? 'Income' : 'Match'}
                        </span>
                      </div>
                      <p>{item.note}</p>
                    </div>
                    <div className="activity-row__amount">
                      <strong>
                        {item.type === 'income' ? formatMoney(item.amountCents) : `+${formatMoney(item.amountCents)}`}
                      </strong>
                      <span>{formatDateTime(item.date)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="activity-note">
              Matches land as their own line in the worker’s passbook. Workers always see what they
              contributed versus what the platform added.
            </p>
          </aside>
        </section>
      </main>

      <Modal
        open={modal === 'pay'}
        eyebrow="Platform payout"
        title="Pay a worker through PensionRail"
        description="The router splits this payment at the source: the pension slice goes to the worker’s vault, the rest to their wallet."
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" form="pay-form" className="btn btn--primary">
              <Plus size={16} aria-hidden="true" /> Send payment
            </button>
          </>
        }
      >
        <form id="pay-form" className="form" onSubmit={handlePay}>
          <div className="field">
            <label htmlFor="pay-worker">Worker</label>
            <select
              id="pay-worker"
              className="select"
              value={selectedWorker?.id ?? ''}
              onChange={(event) => setSelectedWorkerId(event.target.value)}
            >
              {workers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.name} · {worker.role}
                </option>
              ))}
            </select>
            {selectedWorker && (
              <p className="field-hint">
                Current rate {formatPercent(selectedWorker.ratePct)} · vault balance{' '}
                {formatMoney(workerBalance(selectedWorker))} · {selectedWorker.city}
              </p>
            )}
          </div>

          <div className="field">
            <div className="field__row">
              <label htmlFor="pay-amount">Payment amount (USD)</label>
              <output htmlFor="pay-amount">{formatMoney(payCents)}</output>
            </div>
            <input
              id="pay-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              value={payAmount}
              onChange={(event) => {
                setPayAmount(event.target.value);
                setPayError('');
              }}
              aria-invalid={Boolean(payError)}
              aria-describedby={payError ? 'pay-error' : undefined}
            />
            <div className="quick-row">
              {QUICK_AMOUNTS.map((cents) => (
                <button
                  key={cents}
                  type="button"
                  className={`quick-chip ${payCents === cents ? 'is-active' : ''}`}
                  onClick={() => {
                    setPayAmount((cents / 100).toFixed(0));
                    setPayError('');
                  }}
                >
                  {formatMoney(cents)}
                </button>
              ))}
            </div>
            {payError && (
              <p className="field-error" id="pay-error" role="alert">
                {payError}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="pay-source">Payment note</label>
            <input
              id="pay-source"
              type="text"
              value={paySource}
              onChange={(event) => setPaySource(event.target.value)}
              placeholder="e.g. Orbit Couriers payout"
            />
          </div>

          <label className="toggle-row">
            <input
              type="checkbox"
              checked={payMatch}
              onChange={(event) => setPayMatch(event.target.checked)}
            />
            <span className="toggle-row__box" aria-hidden="true" />
            <span>
              <strong>Add a 2% platform match</strong>
              <em>
                {payMatch ? `+${formatMoney(payMatchCents)} to the vault` : 'No match on this payment'}
              </em>
            </span>
          </label>

          {selectedWorker && (
            <div className="split-preview">
              <div className="split-preview__head">
                <span>Payment preview</span>
                <span className="pill pill--quiet">Rate {formatPercent(selectedWorker.ratePct)}</span>
              </div>
              <div className="split-preview__bar" aria-hidden="true">
                <span
                  className="split-preview__wallet"
                  style={{ width: `${payCents > 0 ? (paySplit.wallet / payCents) * 100 : 0}%` }}
                />
                <span
                  className="split-preview__pension"
                  style={{ width: `${payCents > 0 ? (paySplit.pension / payCents) * 100 : 0}%` }}
                />
              </div>
              <dl className="split-preview__rows">
                <div>
                  <dt>Worker wallet</dt>
                  <dd>{formatMoney(paySplit.wallet)}</dd>
                </div>
                <div>
                  <dt>Worker pension vault</dt>
                  <dd className="is-accent">+{formatMoney(paySplit.pension)}</dd>
                </div>
                <div>
                  <dt>Platform match</dt>
                  <dd className="is-gold">+{formatMoney(payMatchCents)}</dd>
                </div>
                <div className="split-preview__total">
                  <dt>New vault balance</dt>
                  <dd>
                    {formatMoney(workerBalance(selectedWorker) + paySplit.pension + payMatchCents)}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={modal === 'match'}
        eyebrow="Platform match"
        title="Add a match to a worker’s vault"
        description="A match is recorded as its own passbook entry, separate from the worker’s own contributions."
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" form="match-form" className="btn btn--primary">
              <Gift size={16} aria-hidden="true" /> Add match
            </button>
          </>
        }
      >
        <form id="match-form" className="form" onSubmit={handleMatch}>
          <div className="field">
            <label htmlFor="match-worker">Worker</label>
            <select
              id="match-worker"
              className="select"
              value={selectedWorker?.id ?? ''}
              onChange={(event) => setSelectedWorkerId(event.target.value)}
            >
              {workers.map((worker) => (
                <option key={worker.id} value={worker.id}>
                  {worker.name} · {worker.role}
                </option>
              ))}
            </select>
            {selectedWorker && (
              <p className="field-hint">
                Vault balance {formatMoney(workerBalance(selectedWorker))} · matched so far{' '}
                {formatMoney(workerMatched(selectedWorker))}
              </p>
            )}
          </div>

          <div className="field">
            <div className="field__row">
              <label htmlFor="match-amount">Match amount (USD)</label>
              <output htmlFor="match-amount">{formatMoney(matchCents)}</output>
            </div>
            <input
              id="match-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              value={matchAmount}
              onChange={(event) => {
                setMatchAmount(event.target.value);
                setMatchError('');
              }}
              aria-invalid={Boolean(matchError)}
              aria-describedby={matchError ? 'match-error' : undefined}
            />
            <div className="quick-row">
              {[500, 1000, 2000, 5000].map((cents) => (
                <button
                  key={cents}
                  type="button"
                  className={`quick-chip ${matchCents === cents ? 'is-active' : ''}`}
                  onClick={() => {
                    setMatchAmount((cents / 100).toFixed(0));
                    setMatchError('');
                  }}
                >
                  {formatMoney(cents)}
                </button>
              ))}
            </div>
            {matchError && (
              <p className="field-error" id="match-error" role="alert">
                {matchError}
              </p>
            )}
          </div>

          {selectedWorker && (
            <div className="split-preview">
              <div className="split-preview__head">
                <span>Match preview</span>
                <span className="pill pill--quiet">{PLATFORM.name}</span>
              </div>
              <dl className="split-preview__rows">
                <div>
                  <dt>Added to vault</dt>
                  <dd className="is-gold">+{formatMoney(matchCents)}</dd>
                </div>
                <div className="split-preview__total">
                  <dt>New vault balance</dt>
                  <dd>{formatMoney(workerBalance(selectedWorker) + matchCents)}</dd>
                </div>
              </dl>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
