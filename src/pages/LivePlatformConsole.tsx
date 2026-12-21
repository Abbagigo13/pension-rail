import { useEffect, useState, type FormEvent } from 'react';
import { Gift, Plus, RefreshCw, Wallet } from 'lucide-react';
import DashboardHeader from '../components/DashboardHeader';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useWallet } from '../store/WalletStore';
import { PLATFORM, QUICK_AMOUNTS } from '../data/demo';
import type { ChainWorkerState } from '../lib/stellar';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatPercent,
  shortAddress,
  shortHash,
} from '../lib/format';
import { splitIncome } from '../lib/pension';

type ModalKind = 'pay' | 'match' | null;

const ADDRESS_PATTERN = /^G[A-Z2-7]{55}$/;

export default function LivePlatformConsole() {
  const wallet = useWallet();
  const { toast } = useToast();

  const [target, setTarget] = useState(wallet.address ?? '');
  const [targetState, setTargetState] = useState<ChainWorkerState | null>(null);
  const [targetLoading, setTargetLoading] = useState(false);
  const [targetError, setTargetError] = useState('');

  const [modal, setModal] = useState<ModalKind>(null);
  const [payAmount, setPayAmount] = useState('10');
  const [paySource, setPaySource] = useState(`${PLATFORM.name} payout`);
  const [payMatch, setPayMatch] = useState(true);
  const [payError, setPayError] = useState('');
  const [matchAmount, setMatchAmount] = useState('10');
  const [matchError, setMatchError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTarget = async (address: string) => {
    const clean = address.trim();
    if (!ADDRESS_PATTERN.test(clean)) {
      setTargetState(null);
      setTargetError('Enter a valid Stellar G… address.');
      return;
    }
    setTargetLoading(true);
    setTargetError('');
    try {
      const state = await wallet.readWorker(clean);
      setTargetState(state);
    } catch (error) {
      setTargetState(null);
      setTargetError(error instanceof Error ? error.message : 'Could not read target vault.');
    } finally {
      setTargetLoading(false);
    }
  };

  useEffect(() => {
    if (!wallet.address) return;
    void loadTarget(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, wallet.address]);

  const targetRatePct = targetState ? targetState.rateBps / 100 : 5;
  const payCents = Math.round((Number(payAmount) || 0) * 100);
  const paySplit = splitIncome(payCents, targetRatePct);
  const payMatchCents = payMatch ? Math.round((payCents * 2) / 100) : 0;
  const matchCents = Math.round((Number(matchAmount) || 0) * 100);

  const openPay = () => {
    setPayAmount('10');
    setPaySource(`${PLATFORM.name} payout`);
    setPayMatch(true);
    setPayError('');
    setModal('pay');
  };

  const openMatch = () => {
    setMatchAmount('10');
    setMatchError('');
    setModal('match');
  };

  const handlePay = async (event: FormEvent) => {
    event.preventDefault();
    if (!targetState) return;
    if (!Number.isFinite(Number(payAmount)) || payCents <= 0) {
      setPayError('Enter a payment amount greater than zero.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await wallet.livePay(
        target.trim(),
        payCents,
        paySource,
        payMatch ? payMatchCents : 0,
      );
      toast(
        `Testnet payment confirmed: ${formatMoney(payCents)}. Tx ${shortHash(result.tx.hash)}${
          result.matchTx ? ` · match ${shortHash(result.matchTx.hash)}` : ''
        }`,
      );
      setModal(null);
      await loadTarget(target);
    } catch (error) {
      setPayError(error instanceof Error ? error.message : 'Could not send the payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMatch = async (event: FormEvent) => {
    event.preventDefault();
    if (!targetState) return;
    if (!Number.isFinite(Number(matchAmount)) || matchCents <= 0) {
      setMatchError('Enter a match amount greater than zero.');
      return;
    }
    setSubmitting(true);
    try {
      const tx = await wallet.liveMatch(target.trim(), matchCents, `${PLATFORM.name} match`);
      toast(`Testnet match confirmed: ${formatMoney(matchCents)}. Tx ${shortHash(tx.hash)}`);
      setModal(null);
      await loadTarget(target);
    } catch (error) {
      setMatchError(error instanceof Error ? error.message : 'Could not add the match.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!wallet.address) return null;

  const tokenBalance = wallet.liveState?.tokenBalance ?? 0;

  return (
    <div className="app-page">
      <DashboardHeader active="platform" accountName={shortAddress(wallet.address)} />

      <main className="container dashboard">
        <div className="demo-banner">
          <span className="demo-banner__dot" aria-hidden="true" />
          Testnet live · wallet connected · unaudited · no real funds · payments are signed by your
          wallet and broadcast to Stellar testnet.
        </div>

        <header className="dash-intro">
          <div>
            <p className="eyebrow">Platform console · testnet live</p>
            <h1 className="display">
              Pay a worker. <em>On-chain.</em>
            </h1>
            <p className="lede">
              Connected as {shortAddress(wallet.address)}. Route prUSD through PensionRouter and add
              a match into the target worker’s vault on Stellar testnet.
            </p>
          </div>
          <div className="dash-intro__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={openPay}
              disabled={!targetState || submitting}
            >
              <Plus size={17} aria-hidden="true" /> Pay income
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={openMatch}
              disabled={!targetState || submitting}
            >
              <Gift size={16} aria-hidden="true" /> Add match
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                void (async () => {
                  setSubmitting(true);
                  try {
                    const tx = await wallet.claimFaucet();
                    toast(`Claimed 100 test prUSD. Tx ${shortHash(tx.hash)}`);
                  } catch (error) {
                    toast(
                      error instanceof Error ? error.message : 'Could not claim test prUSD.',
                      'error',
                    );
                  } finally {
                    setSubmitting(false);
                  }
                })();
              }}
              disabled={submitting}
            >
              <Wallet size={16} aria-hidden="true" /> Get 100 prUSD
            </button>
          </div>
        </header>

        <section className="stat-grid stat-grid--4" aria-label="Live testnet state">
          <div className="stat-card">
            <span className="stat-card__label">Your prUSD balance</span>
            <strong className="stat-card__value">{formatMoney(tokenBalance)}</strong>
            <span className="stat-card__note">connected wallet · testnet</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Target vault</span>
            <strong className="stat-card__value">
              {targetState ? formatMoney(targetState.balance) : '—'}
            </strong>
            <span className="stat-card__note">{shortAddress(target)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Target rate</span>
            <strong className="stat-card__value">{formatPercent(targetRatePct)}</strong>
            <span className="stat-card__note">bps {targetState?.rateBps ?? '—'}</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Target unlock</span>
            <strong className="stat-card__value stat-card__value--small">
              {targetState?.unlockAt ? formatDate(targetState.unlockAt) : 'Not set'}
            </strong>
            <span className="stat-card__note">contributed {targetState ? formatMoney(targetState.contributed) : '—'}</span>
          </div>
        </section>

        <section className="platform-grid">
          <div className="panel">
            <header className="panel__head">
              <div>
                <p className="eyebrow">Target worker</p>
                <h2>Read a vault and route a payment.</h2>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void loadTarget(target)}
                disabled={targetLoading}
              >
                <RefreshCw size={14} aria-hidden="true" /> Refresh
              </button>
            </header>

            <div className="field">
              <label htmlFor="live-target">Worker address</label>
              <input
                id="live-target"
                type="text"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder="G…"
                spellCheck={false}
                autoCapitalize="none"
              />
              <p className="field-hint">
                Defaults to your connected address. Paste any Stellar testnet worker address to pay
                them. {targetLoading ? 'Reading vault…' : ''}
              </p>
              {targetError && (
                <p className="field-error" role="alert">
                  {targetError}
                </p>
              )}
            </div>

            {targetState && (
              <div className="split-preview" style={{ marginTop: 14 }}>
                <div className="split-preview__head">
                  <span>Target vault state</span>
                  <span className="pill pill--quiet">{shortAddress(target)}</span>
                </div>
                <dl className="split-preview__rows">
                  <div>
                    <dt>Vault balance</dt>
                    <dd>{formatMoney(targetState.balance)}</dd>
                  </div>
                  <div>
                    <dt>Contributed</dt>
                    <dd>{formatMoney(targetState.contributed)}</dd>
                  </div>
                  <div>
                    <dt>Matched</dt>
                    <dd className="is-gold">{formatMoney(targetState.matched)}</dd>
                  </div>
                  <div>
                    <dt>Token balance</dt>
                    <dd>{formatMoney(targetState.tokenBalance)}</dd>
                  </div>
                </dl>
              </div>
            )}

            <p className="activity-note">
              Live actions require prUSD in the connected wallet. The demo cohort and seeded testnet
              worker address are listed in the docs and README. Full event history needs an indexer
              (next).
            </p>
          </div>

          <aside className="panel">
            <header className="panel__head">
              <div>
                <p className="eyebrow">Recent live activity</p>
                <h2>This browser session.</h2>
              </div>
            </header>

            {wallet.liveActivity.length === 0 ? (
              <div className="empty-state empty-state--compact">
                <strong>No live activity yet.</strong>
                <p>Pay a worker or add a match to see it here with its real tx hash.</p>
              </div>
            ) : (
              <div className="activity-list">
                {wallet.liveActivity.slice(0, 8).map((item) => (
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
                      {item.txHash && (
                        <a
                          className="tx-link"
                          href={`https://stellar.expert/explorer/testnet/tx/${item.txHash}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Tx · {shortHash(item.txHash)}
                        </a>
                      )}
                    </div>
                    <div className="activity-row__amount">
                      <strong>
                        {item.type === 'income'
                          ? formatMoney(item.amountCents)
                          : `+${formatMoney(item.amountCents)}`}
                      </strong>
                      <span>{formatDateTime(item.date)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </section>
      </main>

      <Modal
        open={modal === 'pay'}
        eyebrow="Testnet live"
        title="Pay a worker through PensionRouter"
        description="Signed by your wallet. The router splits prUSD at the worker’s on-chain rate and deposits the pension slice into their vault."
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" form="live-pay-form" className="btn btn--primary" disabled={submitting}>
              <Plus size={16} aria-hidden="true" /> {submitting ? 'Sending…' : 'Send payment'}
            </button>
          </>
        }
      >
        <form id="live-pay-form" className="form" onSubmit={handlePay}>
          <div className="field">
            <label>Worker</label>
            <input type="text" value={target} readOnly />
            <p className="field-hint">
              Rate {formatPercent(targetRatePct)} · vault {targetState ? formatMoney(targetState.balance) : '—'}
            </p>
          </div>

          <div className="field">
            <div className="field__row">
              <label htmlFor="live-pay-amount">Payment amount (prUSD)</label>
              <output htmlFor="live-pay-amount">{formatMoney(payCents)}</output>
            </div>
            <input
              id="live-pay-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={payAmount}
              onChange={(event) => {
                setPayAmount(event.target.value);
                setPayError('');
              }}
              aria-invalid={Boolean(payError)}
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
              <p className="field-error" role="alert">
                {payError}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="live-pay-source">Payment note</label>
            <input
              id="live-pay-source"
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
              <em>{payMatch ? `+${formatMoney(payMatchCents)} to the vault` : 'No match on this payment'}</em>
            </span>
          </label>

          <div className="split-preview">
            <div className="split-preview__head">
              <span>Payment preview</span>
              <span className="pill pill--quiet">Rate {formatPercent(targetRatePct)}</span>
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
                  {formatMoney((targetState?.balance ?? 0) + paySplit.pension + payMatchCents)}
                </dd>
              </div>
            </dl>
          </div>
        </form>
      </Modal>

      <Modal
        open={modal === 'match'}
        eyebrow="Testnet live"
        title="Add a match to a worker’s vault"
        description="Signed by your wallet. match_funds transfers prUSD into the vault and records a match entry."
        onClose={() => setModal(null)}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" form="live-match-form" className="btn btn--primary" disabled={submitting}>
              <Gift size={16} aria-hidden="true" /> {submitting ? 'Sending…' : 'Add match'}
            </button>
          </>
        }
      >
        <form id="live-match-form" className="form" onSubmit={handleMatch}>
          <div className="field">
            <label>Worker</label>
            <input type="text" value={target} readOnly />
            <p className="field-hint">
              Vault {targetState ? formatMoney(targetState.balance) : '—'} · matched so far{' '}
              {targetState ? formatMoney(targetState.matched) : '—'}
            </p>
          </div>

          <div className="field">
            <div className="field__row">
              <label htmlFor="live-match-amount">Match amount (prUSD)</label>
              <output htmlFor="live-match-amount">{formatMoney(matchCents)}</output>
            </div>
            <input
              id="live-match-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={matchAmount}
              onChange={(event) => {
                setMatchAmount(event.target.value);
                setMatchError('');
              }}
              aria-invalid={Boolean(matchError)}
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
              <p className="field-error" role="alert">
                {matchError}
              </p>
            )}
          </div>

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
                <dd>{formatMoney((targetState?.balance ?? 0) + matchCents)}</dd>
              </div>
            </dl>
          </div>
        </form>
      </Modal>
    </div>
  );
}
