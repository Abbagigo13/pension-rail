import type { LedgerEntry } from '../data/demo';
import { formatDate, formatMoney, formatPercent } from '../lib/format';
import { splitIncome } from '../lib/pension';

interface PassbookCardProps {
  name: string;
  role: string;
  balance: number;
  localValue: string;
  ratePct: number;
  matched: number;
  unlockLabel: string;
  entries: LedgerEntry[];
}

export default function PassbookCard({
  name,
  role,
  balance,
  localValue,
  ratePct,
  matched,
  unlockLabel,
  entries,
}: PassbookCardProps) {
  const sorted = [...entries].sort((a, b) => b.date - a.date);
  const latestIncome = sorted.find((entry) => entry.type === 'income');
  const latestAmount = latestIncome ? latestIncome.walletDelta + latestIncome.pensionDelta : 10000;
  const split = latestIncome
    ? { wallet: latestIncome.walletDelta, pension: latestIncome.pensionDelta }
    : splitIncome(latestAmount, ratePct);
  const latestMatch = sorted.find((entry) => entry.type === 'match' && entry.date >= (latestIncome?.date ?? 0));
  const walletShare = latestAmount > 0 ? Math.max(0, Math.min(100, (split.wallet / latestAmount) * 100)) : 0;
  const pensionShare = 100 - walletShare;
  const previewEntries = sorted.slice(0, 3);

  return (
    <article className="passbook passbook--hero" aria-label="Sample PensionRail passbook">
      <span className="passbook__stamp" aria-hidden="true">
        Auto-split
      </span>

      <header className="passbook__top">
        <span>PensionRail passbook</span>
        <span>No. 0042</span>
      </header>

      <div className="passbook__holder">
        <div>
          <p className="passbook__name">{name}</p>
          <p className="passbook__role">{role}</p>
        </div>
        <span className="passbook__chip">Demo data</span>
      </div>

      <div className="passbook__balance">
        <span className="passbook__label">Retirement vault</span>
        <strong className="passbook__amount">{formatMoney(balance)}</strong>
        <span className="passbook__local">
          ≈ {localValue} <em>· demo FX</em>
        </span>
      </div>

      <div className="passbook__split">
        <div className="passbook__split-head">
          <span>Latest income</span>
          <strong>{formatMoney(latestAmount)}</strong>
        </div>
        <div className="split-bar" aria-hidden="true">
          <span className="split-bar__wallet" style={{ width: `${walletShare}%` }} />
          <span className="split-bar__pension" style={{ width: `${pensionShare}%` }} />
        </div>
        <div className="passbook__split-legend">
          <span>
            <i className="dot dot--green" /> Wallet {formatMoney(split.wallet)}
          </span>
          <span>
            <i className="dot dot--accent" /> Pension {formatMoney(split.pension)}
          </span>
        </div>
        {latestMatch && (
          <p className="passbook__match">
            Platform match <strong>+{formatMoney(latestMatch.pensionDelta)}</strong>
          </p>
        )}
      </div>

      <div className="passbook__mini-ledger">
        {previewEntries.map((entry) => (
          <div key={entry.id} className="passbook__mini-row">
            <span className={`type-mark type-mark--${entry.type}`} aria-hidden="true" />
            <div>
              <p>{entry.label}</p>
              <span>{formatDate(entry.date)}</span>
            </div>
            <strong className={entry.pensionDelta < 0 ? 'is-negative' : ''}>
              {entry.pensionDelta < 0 ? '−' : '+'}
              {formatMoney(Math.abs(entry.pensionDelta))}
            </strong>
          </div>
        ))}
      </div>

      <footer className="passbook__foot">
        <span>
          Rate <strong>{formatPercent(ratePct)}</strong>
        </span>
        <span>
          Matched <strong>{formatMoney(matched)}</strong>
        </span>
        <span>
          Unlocks <strong>{unlockLabel}</strong>
        </span>
      </footer>
    </article>
  );
}
