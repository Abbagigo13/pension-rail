import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Code2,
  Globe2,
  Layers,
  Lock,
  Repeat2,
  Route,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import SiteNav from '../components/SiteNav';
import Footer from '../components/Footer';
import PassbookCard from '../components/PassbookCard';
import SplitDemo from '../components/SplitDemo';
import Reveal from '../components/Reveal';
import ParticleField from '../components/ParticleField';
import { buildSeed } from '../data/demo';
import { formatDate, formatLocal } from '../lib/format';
import { workerBalance, workerMatched } from '../lib/pension';

const steps = [
  {
    number: '01',
    icon: Wallet,
    title: 'Set your rate',
    copy: 'Pick a slice of every payment — 5% is a good start. Change it whenever life changes.',
  },
  {
    number: '02',
    icon: Route,
    title: 'Get paid through PensionRail',
    copy: 'Your platform or client pays your PensionRouter. It splits the payment at the source: pension slice to your vault, the rest to your wallet.',
  },
  {
    number: '03',
    icon: Building2,
    title: 'Platforms add a match',
    copy: 'A platform or client can contribute a match into the same vault. It lands as a separate line in your passbook.',
  },
  {
    number: '04',
    icon: Lock,
    title: 'Unlock later — or handle an emergency',
    copy: 'Funds unlock on your retirement date. If life happens first, an emergency withdrawal returns 90% and keeps a 10% penalty.',
  },
];

const features: {
  icon: LucideIcon;
  title: string;
  copy: string;
  large?: boolean;
  wide?: boolean;
}[] = [
  {
    icon: Route,
    title: 'Automatic at the source',
    copy: 'The contribution is split when income arrives, not after it has already been spent. No transfer to remember, no spreadsheet to maintain.',
    large: true,
  },
  {
    icon: Repeat2,
    title: 'Portable by design',
    copy: 'Your vault belongs to you, not to an employer. Change platforms and keep the same pension record.',
  },
  {
    icon: Building2,
    title: 'Platform matches',
    copy: 'A retention benefit platforms can actually offer — without setting up a pension fund or a custodian.',
  },
  {
    icon: Globe2,
    title: 'Local-currency view',
    copy: 'Balances shown in the money you think in. Preview uses labelled demo FX; Reflector’s fiat oracle on Stellar testnet is next.',
  },
  {
    icon: Lock,
    title: 'Emergency access',
    copy: 'Unlocks at your retirement date. Emergency withdrawals are possible with a transparent 10% penalty.',
  },
  {
    icon: ShieldCheck,
    title: 'Non-custodial',
    copy: 'Funds live in your Soroban vault, not in a company account. The rules are enforced on-chain.',
    wide: true,
  },
  {
    icon: Code2,
    title: 'Open rules',
    copy: 'The contracts and dashboard are open source. Workers and judges can read the rules instead of trusting a terms page.',
  },
];

const useCases = [
  {
    tag: 'Delivery riders',
    title: 'Every payout sends a slice to your future.',
    copy: 'A $100 delivery payout at 5% puts $5 in your vault before it reaches your wallet.',
  },
  {
    tag: 'Ride-hailing drivers',
    title: 'A retirement account that follows you across apps.',
    copy: 'Drive for one platform today and another next month. The passbook stays yours.',
  },
  {
    tag: 'Remote freelancers',
    title: 'A pension without a payroll department.',
    copy: 'Clients pay through your router; the pension slice is handled automatically, in stablecoins.',
  },
  {
    tag: 'Platforms & DAOs',
    title: 'Offer a real benefit without running a fund.',
    copy: 'Add a 2–3% match to workers’ vaults. It shows up in their passbook and yours.',
  },
];

const faqs = [
  {
    q: 'Is my money locked forever?',
    a: 'No. Your vault unlocks on the retirement date shown in your passbook. Before then, you can make an emergency withdrawal at any time: 90% goes to your wallet and a 10% penalty is retained. The exact unlock and penalty rules are enforced by the PensionVault contract.',
  },
  {
    q: 'What happens if I switch platforms?',
    a: 'Nothing happens to your pension. The vault is tied to your account, not your employer. Your new platform simply pays your existing PensionRouter, and the same vault keeps receiving contributions.',
  },
  {
    q: 'How does the platform match work?',
    a: 'A platform or client sends a separate contribution into your vault. It is recorded as its own passbook entry, so you can always see what you contributed versus what was matched.',
  },
  {
    q: 'What does it cost?',
    a: 'PensionRail takes no custody and charges no platform fee in this preview. You pay Stellar testnet network fees in live mode. Demo mode uses local demo data; live mode uses testnet contracts and testnet prUSD. No real funds are involved.',
  },
  {
    q: 'Is this live?',
    a: 'There are two modes. Demo mode uses local demo data so judges and visitors can explore the full flow without a wallet. Click “Connect testnet” in the app header for live mode: on-chain reads, wallet-signed transactions, real tx links, and a 100 prUSD testnet faucet. Contracts are deployed on Stellar testnet and unaudited; Reflector FX is next.',
  },
  {
    q: 'Why Stellar?',
    a: 'Micro-contributions only work when fees are tiny and settlement is fast. Stellar gives us low-cost payments, SEP-41 stablecoins, Soroban smart contracts, and oracles for local-currency display — the pieces a portable pension needs.',
  },
  {
    q: 'Is this financial advice?',
    a: 'No. PensionRail is a software preview for saving a slice of income. It does not provide investment advice, and the preview does not invest funds or promise returns.',
  },
];

export default function Landing() {
  const demo = useMemo(() => {
    const { workers } = buildSeed();
    const amara = workers[0];
    const balance = workerBalance(amara);
    return {
      amara,
      balance,
      matched: workerMatched(amara),
      localValue: formatLocal(balance, amara.currency, amara.fxRate),
      unlockLabel: formatDate(amara.unlockAt),
    };
  }, []);

  return (
    <>
      <ParticleField />
      <div className="landing">
        <SiteNav />

      <main>
        <section className="hero">
          <div className="container hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">
                Micro-pension for gig work <span className="eyebrow__dot" aria-hidden="true" /> Built for Stellar
              </p>
              <h1 className="display hero__title">
                A pension that <em>follows</em> your pay.
              </h1>
              <p className="lede hero__lede">
                PensionRail skims a slice of every Stellar payment into your own retirement vault —
                automatically. No employer plan. No bank. No spreadsheet discipline.
              </p>

              <div className="hero__actions">
                <Link className="btn btn--primary btn--lg" to="/worker">
                  Start your passbook <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link className="btn btn--ghost btn--lg" to="/platform">
                  See the platform view
                </Link>
              </div>

              <ul className="hero__trust" aria-label="Product properties">
                <li>
                  <ShieldCheck size={16} aria-hidden="true" /> Non-custodial Soroban vault
                </li>
                <li>
                  <Route size={16} aria-hidden="true" /> Split at the source
                </li>
                <li>
                  <Layers size={16} aria-hidden="true" /> Stellar testnet contracts deployed
                </li>
              </ul>
            </div>

            <div className="hero__art">
              <div className="hero__orbit hero__orbit--one" aria-hidden="true" />
              <div className="hero__orbit hero__orbit--two" aria-hidden="true" />
              <PassbookCard
                name={demo.amara.name}
                role={`${demo.amara.role} · ${demo.amara.city}`}
                balance={demo.balance}
                localValue={demo.localValue}
                ratePct={demo.amara.ratePct}
                matched={demo.matched}
                unlockLabel={demo.unlockLabel}
                entries={demo.amara.entries}
              />
              <p className="hero__caption">
                Sample passbook. <span>Every payment leaves a line.</span>
              </p>
            </div>
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div className="ticker__track">
            {[
              'Delivery payouts',
              'Ride-hailing',
              'Freelance invoices',
              'Platform matches',
              'Local-currency view',
              'Emergency access',
              'Portable vault',
              'No custodian',
            ].map((item) => (
              <span key={item}>{item}</span>
            ))}
            {[
              'Delivery payouts',
              'Ride-hailing',
              'Freelance invoices',
              'Platform matches',
              'Local-currency view',
              'Emergency access',
              'Portable vault',
              'No custodian',
            ].map((item) => (
              <span key={`${item}-repeat`}>{item}</span>
            ))}
          </div>
        </div>

        <section id="problem" className="section">
          <div className="container problem-grid">
            <Reveal className="problem-grid__intro">
              <p className="eyebrow">01 / The problem</p>
              <h2 className="display">
                Gig work pays now. Retirement is a <em>later</em> problem — until it isn’t.
              </h2>
              <p className="body-copy">
                Delivery riders, drivers, and freelancers earn irregular income with no employer
                pension. Saving is manual, easy to postpone, and the products that exist are tied to
                an employer or a bank. So the years pass, the payments arrive, and nothing is set
                aside for the version of you who stops working.
              </p>
              <p className="body-copy">
                PensionRail starts from a simpler idea: the best moment to save for retirement is
                the moment you get paid.
              </p>
            </Reveal>

            <div className="problem-list">
              {[
                {
                  n: '01',
                  title: 'No employer plan',
                  copy: 'Gig platforms pay for work, not for retirement. There is no payroll deduction, no match, no pension administrator waiting for you.',
                },
                {
                  n: '02',
                  title: 'No automatic trigger',
                  copy: 'Savings apps wait for you to remember. By the time the transfer happens, the money has already been budgeted somewhere else.',
                },
                {
                  n: '03',
                  title: 'No portability',
                  copy: 'When you change platforms or countries, your savings record should not reset. Today it usually does — or never existed.',
                },
              ].map((item, index) => (
                <Reveal key={item.n} delay={index * 90} className="problem-item">
                  <span className="problem-item__num">{item.n}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.copy}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="product" className="section section--ink">
          <div className="container">
            <Reveal>
              <SplitDemo />
            </Reveal>
          </div>
        </section>

        <section id="how-it-works" className="section">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <p className="eyebrow">03 / How it works</p>
                <h2 className="display">
                  Four steps. <em>One</em> of them is automatic.
                </h2>
              </div>
              <p className="section-head__side">
                You set the rule once. After that, PensionRail does the boring part every time you
                get paid.
              </p>
            </Reveal>

            <div className="steps">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 80} className="step">
                    <div className="step__top">
                      <span className="step__num">{step.number}</span>
                      <span className="step__icon">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.copy}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section id="features" className="section section--tint">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <p className="eyebrow">04 / What you get</p>
                <h2 className="display">
                  Built like a passbook. <em>Settled</em> like a rail.
                </h2>
              </div>
              <p className="section-head__side">
                No dashboard confetti. Six concrete behaviours that make a micro-pension useful
                enough to keep.
              </p>
            </Reveal>

            <div className="feature-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Reveal
                    key={feature.title}
                    delay={index * 60}
                    className={`feature-card ${feature.large ? 'feature-card--large' : ''} ${feature.wide ? 'feature-card--wide' : ''}`}
                  >
                    <span className="feature-card__icon">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.copy}</p>
                    {feature.large && (
                      <div className="flowline" aria-label="Example split of a 100 dollar payment">
                        <div className="flowline__source">
                          <span>Income</span>
                          <strong>$100.00</strong>
                        </div>
                        <ArrowRight size={16} aria-hidden="true" className="flowline__arrow" />
                        <div className="flowline__out">
                          <div>
                            <span className="dot dot--green" /> Wallet <strong>$95.00</strong>
                          </div>
                          <div>
                            <span className="dot dot--accent" /> Pension <strong>$5.00</strong>
                          </div>
                          <div>
                            <span className="dot dot--gold" /> Match <strong>+$2.00</strong>
                          </div>
                        </div>
                      </div>
                    )}
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section id="for-platforms" className="section">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <p className="eyebrow">05 / Who it’s for</p>
                <h2 className="display">
                  For the people who get paid <em>piece by piece</em>.
                </h2>
              </div>
              <p className="section-head__side">
                And for the platforms that want to offer something that lasts longer than a referral
                bonus.
              </p>
            </Reveal>

            <div className="use-cases">
              {useCases.map((item, index) => (
                <Reveal key={item.tag} delay={index * 70} className="use-case">
                  <span className="use-case__tag">{item.tag}</span>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </Reveal>
              ))}
            </div>

            <Reveal className="platform-banner">
              <div>
                <p className="eyebrow eyebrow--light">For platforms & DAOs</p>
                <h3>You run the payouts. PensionRail runs the pension.</h3>
                <p>
                  Route worker pay through PensionRouter, add a match, and give every worker a
                  portable passbook. No pension fund. No custodian.
                </p>
              </div>
              <Link className="btn btn--paper btn--lg" to="/platform">
                Open platform console <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>

        <section id="architecture" className="section section--tint">
          <div className="container">
            <Reveal className="section-head">
              <div>
                <p className="eyebrow">06 / Under the hood</p>
                <h2 className="display">
                  Boring infrastructure. <em>On purpose.</em>
                </h2>
              </div>
              <p className="section-head__side">
                The rules live in two small Soroban contracts. The dashboard is just a window into
                them.
              </p>
            </Reveal>

            <div className="arch">
              <Reveal className="arch__copy">
                <h3>Two contracts, one clear job each.</h3>
                <p className="body-copy">
                  <strong>PensionRouter</strong> is the only door income passes through. It enforces
                  the split on-chain: the pension slice goes to your vault, the rest to your wallet.
                </p>
                <p className="body-copy">
                  <strong>PensionVault</strong> holds your balance, records contributions and
                  matches, and enforces the unlock date and emergency-withdrawal penalty. There is no
                  custodian holding your funds.
                </p>
                <div className="stack-list">
                  <span>Soroban · Rust</span>
                  <span>SEP-41 stablecoin</span>
                  <span>Reflector FX oracle</span>
                  <span>Stellar Wallets Kit</span>
                </div>
                <p className="arch__note">
                  Preview build: dashboards currently run on local demo data. Contracts are deployed
                  on Stellar testnet (test token, PensionVault, PensionRouter); wiring the UI to them
                  is next. Contract IDs and transaction hashes are in the docs, README, and{' '}
                  <code>contracts/deployments/testnet.json</code>.
                </p>
                <div className="arch__actions">
                  <Link className="btn btn--ghost" to="/documentation">
                    Read the documentation <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={120} className="arch__diagram-wrap">
                <div className="arch-diagram" role="img" aria-label="PensionRail flow: income goes to PensionRouter, then splits to wallet and PensionVault; Reflector oracle supplies local currency rates.">
                  <div className="arch-node arch-node--source">
                    <span>Income source</span>
                    <strong>Platform · client</strong>
                  </div>
                  <div className="arch-line" aria-hidden="true" />
                  <div className="arch-node arch-node--router">
                    <span>PensionRouter</span>
                    <strong>Enforces the split on-chain</strong>
                  </div>
                  <div className="arch-split" aria-hidden="true">
                    <span />
                    <span />
                  </div>
                  <div className="arch-branches">
                    <div className="arch-node">
                      <span>Your wallet</span>
                      <strong>Rest of payment</strong>
                    </div>
                    <div className="arch-node arch-node--vault">
                      <span>PensionVault</span>
                      <strong>Contribution + match</strong>
                    </div>
                  </div>
                  <div className="arch-oracle">
                    <span>Reflector fiat oracle</span>
                    <strong>Local-currency view</strong>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="faq" className="section">
          <div className="container faq-grid">
            <Reveal>
              <p className="eyebrow">07 / Questions</p>
              <h2 className="display">
                The things people ask <em>before</em> trusting it.
              </h2>
              <p className="body-copy">
                Fair questions. Here are straight answers, including what is not built yet.
              </p>
            </Reveal>

            <div className="faq-list">
              {faqs.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>
                    <span>{item.q}</span>
                    <span className="faq-item__plus" aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="container cta-band__inner">
            <Reveal>
              <p className="eyebrow eyebrow--light">Start small. Start at the next payment.</p>
              <h2 className="display display--light">
                Your next payment can start your <em>pension</em>.
              </h2>
              <p className="cta-band__copy">
                Open the worker passbook, simulate a payout, and watch the split happen. Or open the
                platform console and pay a worker yourself.
              </p>
              <div className="cta-band__actions">
                <Link className="btn btn--ink btn--lg" to="/worker">
                  Open worker passbook <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link className="btn btn--outline-light btn--lg" to="/platform">
                  Open platform console
                </Link>
              </div>
              <p className="cta-band__fine">
                Preview build · demo data · no real funds · Stellar Hacks: Full Orbit
              </p>
            </Reveal>
          </div>
        </section>
      </main>

        <Footer />
      </div>
    </>
  );
}
