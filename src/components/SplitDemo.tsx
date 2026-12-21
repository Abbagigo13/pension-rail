import { useId, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FX_NOTE, FX_RATES } from '../data/demo';
import { formatLocal, formatMoney, formatPercent } from '../lib/format';
import { splitIncome } from '../lib/pension';

const MATCH_OPTIONS = [0, 2, 3, 5];

export default function SplitDemo() {
  const amountId = useId();
  const rateId = useId();
  const currencyId = useId();

  const [amountDollars, setAmountDollars] = useState(100);
  const [ratePct, setRatePct] = useState(5);
  const [matchPct, setMatchPct] = useState(2);
  const [currency, setCurrency] = useState('EUR');

  const numbers = useMemo(() => {
    const amountCents = Math.round(amountDollars * 100);
    const { wallet, pension } = splitIncome(amountCents, ratePct);
    const match = Math.round((amountCents * matchPct) / 100);
    const total = pension + match;
    const walletShare = amountCents > 0 ? (wallet / amountCents) * 100 : 0;
    const pensionShare = amountCents > 0 ? (pension / amountCents) * 100 : 0;
    return { amountCents, wallet, pension, match, total, walletShare, pensionShare };
  }, [amountDollars, ratePct, matchPct]);

  return (
    <div className="split-demo">
      <div className="split-demo__copy">
        <p className="eyebrow eyebrow--light">02 / The product</p>
        <h2 className="display display--light">
          The split happens <em>before</em> you can spend it.
        </h2>
        <p className="lede lede--light">
          Set a rate once. Every payment that runs through PensionRail is divided at the source:
          the pension slice goes straight into your vault, the rest lands in your wallet.
        </p>

        <ul className="check-list check-list--light">
          <li>
            <span>01</span> Works on any size payment — micro-contributions add up.
          </li>
          <li>
            <span>02</span> Platforms can add a match without running a pension fund.
          </li>
          <li>
            <span>03</span> You can change your rate at any time. No lock-in on the rate itself.
          </li>
        </ul>

        <p className="split-demo__note">
          Move the numbers. This is an illustrative calculator; live splits are enforced by the
          PensionRouter contract on Stellar testnet.
        </p>
      </div>

      <div className="receipt" aria-label="Interactive payment split calculator">
        <header className="receipt__head">
          <div>
            <span className="receipt__kicker">Payment receipt</span>
            <strong>Split preview</strong>
          </div>
          <span className="receipt__tag">Demo</span>
        </header>

        <div className="receipt__controls">
          <div className="field">
            <div className="field__row">
              <label htmlFor={amountId}>Payment amount</label>
              <output htmlFor={amountId}>{formatMoney(numbers.amountCents)}</output>
            </div>
            <input
              id={amountId}
              type="range"
              min={20}
              max={500}
              step={5}
              value={amountDollars}
              onChange={(event) => setAmountDollars(Number(event.target.value))}
            />
            <div className="range-scale">
              <span>$20</span>
              <span>$500</span>
            </div>
          </div>

          <div className="field">
            <div className="field__row">
              <label htmlFor={rateId}>Your pension rate</label>
              <output htmlFor={rateId}>{formatPercent(ratePct)}</output>
            </div>
            <input
              id={rateId}
              type="range"
              min={1}
              max={15}
              step={1}
              value={ratePct}
              onChange={(event) => setRatePct(Number(event.target.value))}
            />
            <div className="range-scale">
              <span>1%</span>
              <span>15%</span>
            </div>
          </div>

          <div className="field field--inline">
            <span className="field__label">Platform match</span>
            <div className="segmented" role="group" aria-label="Platform match percentage">
              {MATCH_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`segmented__btn ${matchPct === option ? 'is-active' : ''}`}
                  aria-pressed={matchPct === option}
                  onClick={() => setMatchPct(option)}
                >
                  {option === 0 ? 'None' : `${option}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="field field--inline">
            <label htmlFor={currencyId} className="field__label">
              Show pension in
            </label>
            <select
              id={currencyId}
              className="select"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              <option value="USD">USD — US dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — Pound sterling</option>
              <option value="JPY">JPY — Japanese yen</option>
            </select>
          </div>
        </div>

        <div className="receipt__split" aria-hidden="true">
          <span className="receipt__bar receipt__bar--wallet" style={{ width: `${numbers.walletShare}%` }} />
          <span className="receipt__bar receipt__bar--pension" style={{ width: `${numbers.pensionShare}%` }} />
        </div>

        <dl className="receipt__rows">
          <div>
            <dt>To your wallet</dt>
            <dd>{formatMoney(numbers.wallet)}</dd>
          </div>
          <div>
            <dt>To your pension vault</dt>
            <dd className="is-accent">+{formatMoney(numbers.pension)}</dd>
          </div>
          <div>
            <dt>Platform match</dt>
            <dd className="is-gold">+{formatMoney(numbers.match)}</dd>
          </div>
          <div className="receipt__total">
            <dt>Added to your vault</dt>
            <dd>
              +{formatMoney(numbers.total)}
              <span>
                ≈ {formatLocal(numbers.total, currency, FX_RATES[currency])}
              </span>
            </dd>
          </div>
        </dl>

        <p className="receipt__foot">
          <ArrowRight size={14} aria-hidden="true" />
          After 10 payments like this: <strong>{formatMoney(numbers.total * 10)}</strong> in your
          vault.
        </p>
        <p className="receipt__fine">{FX_NOTE}</p>
      </div>
    </div>
  );
}
