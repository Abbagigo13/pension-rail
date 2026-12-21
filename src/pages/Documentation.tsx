import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Code2,
  Globe2,
  Lock,
  Route,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import DashboardHeader from '../components/DashboardHeader';
import Footer from '../components/Footer';

const TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'features', label: 'Features' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'getting-started', label: 'Getting started' },
  { id: 'security', label: 'Security & limits' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'faq', label: 'FAQ' },
];

const DOC_FEATURES: {
  icon: LucideIcon;
  title: string;
  copy: string;
  status: string;
  tone: 'built' | 'next' | 'roadmap';
}[] = [
  {
    icon: Route,
    title: 'Automatic at the source',
    copy: 'Income is split when it arrives: the pension slice goes to the vault, the rest to the worker wallet. Demo logic mirrors the deployed PensionRouter.',
    status: 'Contract live',
    tone: 'built',
  },
  {
    icon: Wallet,
    title: 'Portable vault',
    copy: 'The vault belongs to the worker, not an employer. Switching platforms keeps the same passbook and contribution history.',
    status: 'Contract live',
    tone: 'built',
  },
  {
    icon: Building2,
    title: 'Platform matches',
    copy: 'Platforms add a separate contribution to the same vault via match_funds. Matches are recorded as their own ledger entries.',
    status: 'Contract live',
    tone: 'built',
  },
  {
    icon: Globe2,
    title: 'Local-currency view',
    copy: 'Balances are shown in a local currency. Demo mode uses labelled demo FX; live mode reads Reflector’s fiat oracle on testnet with staleness and fallback.',
    status: 'Reflector live',
    tone: 'built',
  },
  {
    icon: Lock,
    title: 'Unlock and emergency access',
    copy: 'Funds unlock on the retirement date. An emergency withdrawal returns 90% and retains a 10% penalty in the vault’s penalty pool.',
    status: 'Contract live',
    tone: 'built',
  },
  {
    icon: ShieldCheck,
    title: 'Non-custodial',
    copy: 'No company account holds the funds. The deployed Soroban vault enforces the rules on-chain, and the router only moves payment slices.',
    status: 'Contract live',
    tone: 'built',
  },
  {
    icon: Code2,
    title: 'Open rules',
    copy: 'The landing page, dashboards, store logic, and documentation are open source so workers and judges can read exactly what the product does.',
    status: 'Open source',
    tone: 'built',
  },
];

const FAQS = [
  {
    q: 'What is real in this preview, and what is demo data?',
    a: 'The landing page, worker passbook, platform console, documentation, split calculations, lock and emergency rules, and local persistence are implemented. The Soroban contracts and faucet are deployed on Stellar testnet with verified transactions. Demo mode uses local data in your browser; clicking “Connect testnet” switches to live on-chain reads and wallet-signed writes with real tx links. No real funds are involved.',
  },
  {
    q: 'Where is the Soroban code?',
    a: 'The contracts live in contracts/ (test_token, pension_vault, pension_router, faucet) with 26 passing tests. They are deployed on Stellar testnet; contract IDs, wasm hashes, identities, and every transaction hash are in contracts/deployments/testnet.json, the README, and the architecture section above. Frontend live mode is wired; Reflector FX and automated frontend tests are next.',
  },
  {
    q: 'How do I reset the demo?',
    a: 'Open the Platform console and click “Reset demo data”, or open Worker passbook → Settings → “Reset demo data”. That clears the local demo state and rebuilds the sample cohort.',
  },
  {
    q: 'What happens when a worker changes platforms?',
    a: 'The vault is tied to the worker account, not the platform. In the planned on-chain design, a new platform simply pays the worker’s existing PensionRouter and the same PensionVault keeps receiving contributions and matches.',
  },
  {
    q: 'Why Stellar?',
    a: 'Micro-contributions only work when fees are tiny and settlement is fast. Stellar provides low-cost payments, SEP-41 stablecoins, Soroban smart contracts, and oracles for local-currency display — the pieces a portable pension needs.',
  },
  {
    q: 'Is this financial advice?',
    a: 'No. PensionRail is a software preview for saving a slice of income. It does not provide investment advice, does not invest funds, and does not promise returns.',
  },
];

export default function Documentation() {
  const [active, setActive] = useState('overview');

  useEffect(() => {
    const sections = TOC.map((item) => document.getElementById(item.id)).filter(
      (node): node is HTMLElement => Boolean(node),
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-96px 0px -62% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="app-page">
      <DashboardHeader active="docs" />

      <main className="container docs-page">
        <header className="docs-hero">
          <div className="docs-breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Documentation</span>
          </div>
          <p className="eyebrow">
            <BookOpen size={14} aria-hidden="true" /> Documentation · v0.4 live testnet + Reflector FX
          </p>
          <h1 className="display">
            Everything in PensionRail — including what is <em>not built yet</em>.
          </h1>
          <p className="lede">
            A working product overview, the architecture behind it, how to run the preview, and an
            honest list of what is demo data versus what comes next.
          </p>
          <div className="docs-hero__meta">
            <span>Last updated · 21 Dec 2026</span>
            <span>Status · demo + live testnet + Reflector FX + tests</span>
            <span>Contracts + faucet · deployed on Stellar testnet</span>
          </div>
          <div className="docs-hero__actions">
            <Link className="btn btn--primary" to="/worker">
              Open worker passbook <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="btn btn--ghost" to="/platform">
              Open platform console
            </Link>
          </div>
        </header>

        <div className="docs-layout">
          <aside className="docs-toc" aria-label="Documentation contents">
            <p className="docs-toc__title">On this page</p>
            <nav className="docs-toc__nav">
              {TOC.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={active === item.id ? 'is-active' : ''}
                  onClick={() => setActive(item.id)}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="docs-toc__card">
              <p className="eyebrow">Preview status</p>
              <strong>v0.4 · Live + Reflector + tests</strong>
              <p>
                Demo mode is the default. Click “Connect testnet” for live on-chain reads/writes,
                wallet signing, tx links, the 100 prUSD faucet, and Reflector fiat FX. 26 contract
                tests, 18 unit tests, and 4 Playwright tests pass. Event indexer and passkeys are
                next.
              </p>
              <Link className="text-link" to="/worker">
                Open the passbook <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div className="docs-content">
            <section id="overview" className="doc-section">
              <p className="eyebrow">01 / Overview</p>
              <h2 className="display">
                A portable micro-pension for people paid <em>piece by piece</em>.
              </h2>
              <p className="body-copy">
                PensionRail is a retirement savings product for gig workers, freelancers, and the
                platforms that pay them. It lives on Stellar: when income arrives, a slice is routed
                automatically into a non-custodial Soroban vault, while the rest goes to the worker’s
                wallet. Platforms can add a match. Workers get a portable passbook that follows them
                across platforms.
              </p>
              <p className="body-copy">
                The product starts from one observation: the best moment to save for retirement is
                the moment you get paid. Gig work has no payroll department to make that happen, so
                PensionRail puts the split at the payment rail itself.
              </p>

              <div className="doc-callout doc-callout--accent">
                <strong>Current status — contracts deployed, live mode + Reflector FX + tests wired.</strong>
                <p>
                  PensionRouter, PensionVault, the prUSD test token, and PensionFaucet are
                  implemented, covered by 26 passing contract tests, and deployed on Stellar testnet.
                  Contract IDs and transaction hashes are listed below and in
                  contracts/deployments/testnet.json. The worker and platform dashboards keep a
                  clearly labelled demo mode and switch to live on-chain reads/writes when you click
                  “Connect testnet” in the header; live mode reads Reflector’s fiat oracle with
                  staleness and fallback. 18 Vitest unit tests and 4 Playwright e2e tests pass. An
                  event indexer and passkey onboarding are next. No real funds are involved.
                </p>
              </div>

              <div className="doc-cols">
                <div className="doc-card">
                  <span className="doc-card__label">For workers</span>
                  <h3>Save without a payroll department.</h3>
                  <p>
                    Set a rate once, get paid through PensionRail, and watch the pension slice land
                    in a passbook that belongs to you — not to an employer or a bank.
                  </p>
                </div>
                <div className="doc-card">
                  <span className="doc-card__label">For platforms & DAOs</span>
                  <h3>A retention benefit that is not a coupon.</h3>
                  <p>
                    Route worker pay through PensionRouter and add a match to each vault. No pension
                    fund to run, no custodian to appoint, no spreadsheet to reconcile.
                  </p>
                </div>
              </div>

              <h3>Build status</h3>
              <div className="doc-table-wrap">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Area</th>
                      <th>Status</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Landing page</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>Problem, interactive split demo, features, architecture, FAQ, CTA.</td>
                    </tr>
                    <tr>
                      <td>Worker passbook</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>Summary, ledger, filters, split simulation, settings, withdrawals.</td>
                    </tr>
                    <tr>
                      <td>Platform console</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>Worker list, pay income, 2% match option, match modal, activity.</td>
                    </tr>
                    <tr>
                      <td>Local demo store</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>
                        Browser persistence under <code>pensionrail-demo-v3</code>; reset in the UI.
                      </td>
                    </tr>
                    <tr>
                      <td>PensionRouter + PensionVault + prUSD token + faucet</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                      <td>26 tests pass; deployed on Stellar testnet; IDs + tx hashes below.</td>
                    </tr>
                    <tr>
                      <td>UI wired to real transactions (live mode)</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>Connect testnet wallet; signed reads/writes, tx links, faucet claim.</td>
                    </tr>
                    <tr>
                      <td>Reflector FX oracle</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>Live mode reads testnet fiat feed; 6h staleness check; source/time; demo fallback.</td>
                    </tr>
                    <tr>
                      <td>Automated frontend tests</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                      <td>18 Vitest unit tests + 4 Playwright e2e tests passing.</td>
                    </tr>
                    <tr>
                      <td>Passkey / smart accounts</td>
                      <td>
                        <span className="status status--roadmap">Roadmap</span>
                      </td>
                      <td>Seedless onboarding and spending policies after contracts.</td>
                    </tr>
                    <tr>
                      <td>Audit + mainnet</td>
                      <td>
                        <span className="status status--later">Later</span>
                      </td>
                      <td>External review, mainnet readiness, and production limits.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section id="how-it-works" className="doc-section">
              <p className="eyebrow">02 / How it works</p>
              <h2 className="display">
                Four steps. <em>One</em> of them is automatic.
              </h2>
              <p className="body-copy">
                PensionRail has one job: take the decision out of saving. The worker sets a rate; the
                payment rail enforces it every time income arrives.
              </p>

              <ol className="doc-steps">
                <li className="doc-step">
                  <span className="doc-step__num">01</span>
                  <div>
                    <h4>Set your rate</h4>
                    <p>
                      The worker chooses a contribution rate between 1% and 15% (default 5%). In the
                      preview this lives in Worker passbook → Settings. On-chain, the rate is stored
                      on the worker’s vault.
                    </p>
                  </div>
                </li>
                <li className="doc-step">
                  <span className="doc-step__num">02</span>
                  <div>
                    <h4>Get paid through PensionRouter</h4>
                    <p>
                      Income is sent to the worker’s PensionRouter instead of directly to the wallet.
                      The router enforces the split at the source: the pension slice goes to the
                      vault, the rest to the worker’s wallet. The preview mirrors this in{' '}
                      <code>sendIncome</code>.
                    </p>
                  </div>
                </li>
                <li className="doc-step">
                  <span className="doc-step__num">03</span>
                  <div>
                    <h4>Platforms add a match</h4>
                    <p>
                      A platform or client can contribute a separate match into the same vault. It is
                      recorded as its own passbook entry, so the worker always sees what they
                      contributed versus what was matched. The preview mirrors this in{' '}
                      <code>addMatch</code>.
                    </p>
                  </div>
                </li>
                <li className="doc-step">
                  <span className="doc-step__num">04</span>
                  <div>
                    <h4>Unlock later — or handle an emergency</h4>
                    <p>
                      Funds unlock on the retirement date. Before then, an emergency withdrawal
                      returns 90% to the wallet and retains a 10% penalty. The preview enforces this
                      in <code>withdraw(workerId, amountCents, emergency)</code>.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="doc-callout doc-callout--green">
                <strong>Example: a $100 payment at 5% with a 2% match.</strong>
                <p>
                  $95 goes to the worker’s wallet. $5 goes to the pension vault. The platform adds a
                  $2 match, so the vault gains $7 in total. At the preview’s demo EUR rate, $7 is
                  shown as approximately €6.44. No investment returns are assumed.
                </p>
              </div>

              <h3>Try the demo flow</h3>
              <ol className="doc-list">
                <li>
                  Open <Link to="/worker">Worker passbook</Link> and click <strong>Simulate income</strong>.
                  Enter $100 and confirm. The ledger shows a $95 wallet line and a $5 vault line.
                </li>
                <li>
                  Open <strong>Settings</strong> and set the unlock date to <strong>1 minute (demo
                  shortcut)</strong>. Wait for the lock to expire; <strong>Withdraw at unlock</strong>{' '}
                  becomes available.
                </li>
                <li>
                  Open <Link to="/platform">Platform console</Link>, click <strong>Pay income</strong>{' '}
                  for any worker, leave the 2% match enabled, and confirm. Two new ledger entries
                  appear for that worker.
                </li>
                <li>
                  Use <strong>Emergency withdrawal</strong> to see the 10% penalty preview before
                  confirming.
                </li>
              </ol>

              <div className="doc-callout">
                <strong>Preview honesty note.</strong>
                <p>
                  These actions update local demo state in your browser only. They do not broadcast a
                  Stellar transaction, do not move real funds, and do not touch a contract yet. The
                  same flows will call the deployed contracts once the next build step is complete.
                </p>
              </div>
            </section>

            <section id="features" className="doc-section">
              <p className="eyebrow">03 / Features</p>
              <h2 className="display">
                Concrete behaviours, with their <em>current status</em>.
              </h2>
              <p className="body-copy">
                Each feature below is either working in the preview, designed and queued for the
                contract step, or explicitly on the roadmap. Nothing is marked “live” until it is.
              </p>

              <div className="doc-feature-grid">
                {DOC_FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <article key={feature.title} className="doc-feature">
                      <div className="doc-feature__head">
                        <span className="doc-feature__icon">
                          <Icon size={17} aria-hidden="true" />
                        </span>
                        <span className={`status status--${feature.tone}`}>{feature.status}</span>
                      </div>
                      <h3>{feature.title}</h3>
                      <p>{feature.copy}</p>
                    </article>
                  );
                })}
              </div>
            </section>

            <section id="architecture" className="doc-section">
              <p className="eyebrow">04 / Architecture</p>
              <h2 className="display">
                Two contracts, one clear job <em>each</em>.
              </h2>
              <p className="body-copy">
                The frontend is deliberately thin: it presents a passbook and calls a small set of
                actions. The rules live in two Soroban contracts and a SEP-41 test token. The diagram
                shows the flow; the contracts are deployed on Stellar testnet and wiring the UI to
                them is next.
              </p>

              <div className="arch-diagram docs-arch" role="img" aria-label="PensionRail flow: income goes to PensionRouter, then splits to wallet and PensionVault; Reflector oracle supplies local currency rates.">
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

              <h3>Deployed testnet contracts (21 Dec 2026)</h3>
              <div className="doc-table-wrap">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Contract</th>
                      <th>Testnet ID</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Test token <code>prUSD</code> (7 decimals)</td>
                      <td><code>CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4</code></td>
                      <td><span className="status status--built">Deployed</span></td>
                    </tr>
                    <tr>
                      <td><code>PensionVault</code></td>
                      <td><code>CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS</code></td>
                      <td><span className="status status--built">Deployed</span></td>
                    </tr>
                    <tr>
                      <td><code>PensionRouter</code></td>
                      <td><code>CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H</code></td>
                      <td><span className="status status--built">Deployed</span></td>
                    </tr>
                    <tr>
                      <td><code>PensionFaucet</code> (100 prUSD / 24h)</td>
                      <td><code>CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF</code></td>
                      <td><span className="status status--built">Deployed</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="body-copy">
                Wasm hashes, identities, balances, and every deployment/interaction tx hash are in{' '}
                <code>contracts/deployments/testnet.json</code> and the root README. The testnet
                smoke flow verified a 100 prUSD payment (95 wallet / 5 vault), a 2 prUSD match, a
                1 prUSD emergency withdrawal (0.9 net / 0.1 penalty), and a 100 prUSD faucet claim.
              </p>

              <h3>Frontend</h3>
              <p className="body-copy">
                Built with React, Vite, TypeScript, and React Router. The design system is a small
                set of hand-written CSS files under <code>src/styles/</code>; there is no component
                framework. Routes are <code>/</code> (landing), <code>/documentation</code> (this
                page), <code>/worker</code> (worker passbook), and <code>/platform</code> (platform
                console). State lives in <code>src/store/PensionStore.tsx</code> and persists to{' '}
                <code>localStorage</code> under <code>pensionrail-demo-v3</code>.
              </p>

              <h3>Data model (preview)</h3>
              <div className="doc-table-wrap">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Fields</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>Worker</code>
                      </td>
                      <td>
                        id, name, role, city, currency, fxRate, ratePct, unlockAt, account, entries
                      </td>
                      <td>
                        Demo workers live in <code>src/data/demo.ts</code>.
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>LedgerEntry</code>
                      </td>
                      <td>
                        id, type, label, date, walletDelta, pensionDelta, penalty?, demo, txHash?
                      </td>
                      <td>
                        <code>type</code> is income, match, withdrawal, or emergency.
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PlatformActivity</code>
                      </td>
                      <td>id, type, workerId, workerName, amountCents, date, note</td>
                      <td>Feeds the “Recent activity” panel.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3>Frontend store API (implemented)</h3>
              <div className="doc-table-wrap">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>What it does</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>sendIncome(workerId, amountCents, source)</code>
                      </td>
                      <td>Splits income by the worker’s rate; adds an income ledger entry and activity.</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>addMatch(workerId, amountCents, note?)</code>
                      </td>
                      <td>Adds a platform match as its own ledger entry and activity item.</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>withdraw(workerId, amountCents, emergency)</code>
                      </td>
                      <td>
                        Validates balance and unlock state; applies the 10% emergency penalty when
                        needed.
                      </td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>updateRate(workerId, ratePct)</code>
                      </td>
                      <td>Clamps the contribution rate between 1% and 20%.</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>updateLock(workerId, durationMs)</code>
                      </td>
                      <td>Sets the unlock date to now + duration.</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>resetDemo()</code>
                      </td>
                      <td>Rebuilds the sample cohort and clears local demo state.</td>
                      <td>
                        <span className="status status--built">Built</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3>Deployed contract interface (testnet)</h3>
              <div className="doc-table-wrap">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Contract · entry point</th>
                      <th>Purpose</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>PensionRouter.pay(payer, worker, amount, source)</code>
                      </td>
                      <td>Receive income, split it, forward the wallet share and deposit the pension slice.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PensionVault.set_rate(worker, rate_bps)</code>
                      </td>
                      <td>Store the worker’s contribution rate.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PensionVault.set_unlock(worker, timestamp)</code>
                      </td>
                      <td>Set the retirement unlock date.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PensionVault.match_funds(from, worker, amount, source)</code>
                      </td>
                      <td>Transfer a platform match into the worker’s vault and record it.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PensionVault.withdraw(worker, amount)</code>
                      </td>
                      <td>Normal withdrawal once the unlock date has passed.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PensionVault.emergency_withdraw(worker, amount)</code>
                      </td>
                      <td>Pay 90% to the worker and retain a 10% penalty.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <code>PensionVault.balance(worker)</code> · <code>entries(worker)</code>
                      </td>
                      <td>Read vault balance and ledger history.</td>
                      <td>
                        <span className="status status--built">Deployed</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="doc-callout">
                <strong>Deployed interface notes.</strong>
                <p>
                  The vault constructor is <code>(token, admin)</code>; the admin calls{' '}
                  <code>set_router(router)</code> once, after which the admin has no fund-moving
                  power. The router also exposes <code>quote(worker, amount)</code>. Tests cover
                  unauthorized callers, split conservation, rate clamp, unlock boundary, and the 10%
                  emergency penalty. Events currently use <code>Events::publish</code> (SDK 30
                  deprecation warning); an event indexer and normal-withdraw testnet smoke test are
                  still next.
                </p>
              </div>

              <h3>Amounts and decimals</h3>
              <p className="body-copy">
                The preview stores amounts as integer USD cents to avoid floating-point drift. The
                on-chain token uses the SEP-41 token’s 7-decimal units; conversion happens at the
                UI and contract boundary. The local-currency value is display-only: demo mode uses
                labelled demo FX; live mode reads Reflector’s testnet fiat oracle with a 6-hour
                staleness check and labelled demo fallback.
              </p>
            </section>

            <section id="getting-started" className="doc-section">
              <p className="eyebrow">05 / Getting started</p>
              <h2 className="display">
                Run the preview in <em>under a minute</em>.
              </h2>
              <p className="body-copy">
                The frontend is a standard Vite + React + TypeScript project. No environment
                variables, API keys, or wallets are required for the demo.
              </p>

              <h3>Prerequisites</h3>
              <ul className="doc-list">
                <li>
                  <strong>Node.js 22.12+</strong> and npm (Node 24 is what this preview was built
                  with).
                </li>
                <li>
                  For the next contract step: Rust, the <code>wasm32v1-none</code> target, and
                  Stellar CLI 30.1.0.
                </li>
              </ul>

              <h3>Run the app</h3>
              <pre className="doc-code">
                <code>{`cd pensionrail
npm install
npm run dev
# open http://localhost:5173`}</code>
              </pre>

              <h3>Build and preview</h3>
              <pre className="doc-code">
                <code>{`npm run build
npm run preview
# preview serves the production build on http://localhost:4173`}</code>
              </pre>

              <h3>Routes</h3>
              <div className="doc-table-wrap">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Route</th>
                      <th>What it is</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>/</code>
                      </td>
                      <td>Landing page: problem, interactive split demo, features, architecture, FAQ.</td>
                    </tr>
                    <tr>
                      <td>
                        <code>/documentation</code>
                      </td>
                      <td>This overview, architecture, run instructions, security notes, roadmap.</td>
                    </tr>
                    <tr>
                      <td>
                        <code>/worker</code>
                      </td>
                      <td>Worker passbook with ledger, split simulation, settings, withdrawals.</td>
                    </tr>
                    <tr>
                      <td>
                        <code>/platform</code>
                      </td>
                      <td>Platform console with worker payouts, matches, activity, reset demo.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3>Environment variables</h3>
              <p className="body-copy">
                None are required for the preview. The planned testnet wiring will add variables such
                as <code>VITE_RPC_URL</code>, <code>VITE_NETWORK_PASSPHRASE</code>,{' '}
                <code>VITE_TOKEN_CONTRACT_ID</code>, <code>VITE_ROUTER_CONTRACT_ID</code>,{' '}
                <code>VITE_VAULT_CONTRACT_ID</code>, and <code>VITE_REFLECTOR_ORACLE_ID</code>. They
                are not read by this build yet. Never commit secrets; Stellar contract IDs and
                public RPC URLs are not secrets, but signing keys are.
              </p>

              <h3>Demo data</h3>
              <p className="body-copy">
                Demo state is stored in <code>localStorage</code> under{' '}
                <code>pensionrail-demo-v3</code>. To reset it, click <strong>Reset demo data</strong>{' '}
                in the Platform console, or open Worker passbook → <strong>Settings</strong> →{' '}
                <strong>Reset demo data</strong>. The seed cohort is four workers, eight income
                payments for the primary worker, and platform matches.
              </p>

              <h3>Contracts (deployed on testnet)</h3>
              <p className="body-copy">
                The contracts live in <code>contracts/</code> (Cargo workspace: <code>test_token</code>,{' '}
                <code>pension_vault</code>, <code>pension_router</code>). They are built with Soroban
                Rust SDK 30.x and Stellar CLI 30.1.0 and deployed on Stellar testnet. Contract IDs,
                wasm hashes, identities, and transaction hashes are in{' '}
                <code>contracts/deployments/testnet.json</code> and the root README.
              </p>
              <pre className="doc-code">
                <code>{`cd contracts
$env:RUSTFLAGS='-C link-arg=-Wl,--exclude-all-symbols'
cargo +stable-x86_64-pc-windows-gnu test      # 26 passed
$env:STELLAR_CLI_VERSION='30.1.0'
cargo +stable-x86_64-pc-windows-gnu build --target wasm32v1-none --release`}</code>
              </pre>
              <p className="body-copy">
                The frontend live mode is wired to these contracts: click “Connect testnet” in the
                app header, then worker and platform actions read/write on-chain with wallet signing
                and real tx links. Live mode includes a faucet button for 100 test prUSD / 24h and
                Reflector fiat FX with staleness/fallback. Automated tests:
              </p>
              <pre className="doc-code">
                <code>{`npm run build
npm test          # 18 Vitest tests
npm run test:e2e  # 4 Playwright tests (Chrome channel)`}</code>
              </pre>
            </section>

            <section id="security" className="doc-section">
              <p className="eyebrow">06 / Security & limits</p>
              <h2 className="display">
                What is enforced now. What is <em>promised next</em>.
              </h2>
              <p className="body-copy">
                A hackathon preview should be honest about its trust boundaries. Demo mode runs in the
                frontend store; live mode signs real transactions against the deployed testnet
                contracts, which enforce the rules on-chain.
              </p>

              <div className="doc-cols">
                <div className="doc-card">
                  <span className="doc-card__label">Enforced on-chain (testnet)</span>
                  <h3>Rules that already work.</h3>
                  <ul className="doc-list doc-list--tight">
                    <li>Worker authorization on rate, unlock, and withdrawals.</li>
                    <li>Router-enforced split at payment time.</li>
                    <li>Vault-held funds with no custodian or admin withdraw.</li>
                    <li>Unlock date and 10% emergency penalty in contract code.</li>
                    <li>Checked arithmetic, rate clamp, and balance checks.</li>
                    <li>Events + 26 passing contract tests including unauthorized callers.</li>
                  </ul>
                </div>
                <div className="doc-card">
                  <span className="doc-card__label">Still next</span>
                  <h3>Gaps before production.</h3>
                  <ul className="doc-list doc-list--tight">
                    <li>Event indexer for full live history.</li>
                    <li>Passkey / smart-account onboarding.</li>
                    <li>Normal-withdraw live wallet smoke test.</li>
                    <li>External audit and mainnet readiness.</li>
                    <li>Route-level code splitting for wallet bundle.</li>
                    <li>No real funds or investment promises.</li>
                  </ul>
                </div>
              </div>

              <div className="doc-callout doc-callout--accent">
                <strong>Preview limitations — read before evaluating.</strong>
                <p>
                  Demo mode uses local data; live mode broadcasts real Stellar testnet transactions
                  signed by your wallet. No real funds are involved. Contracts are deployed on
                  Stellar testnet and unaudited. Live-mode local-currency values read Reflector’s
                  testnet fiat oracle with a 6h staleness check, falling back to labelled demo FX if
                  unavailable. Live ledger entries are stored in this browser until an event indexer
                  exists. There is no passkey or smart-account onboarding yet. The preview does not
                  invest funds, promise returns, or provide financial advice.
                </p>
              </div>

              <h3>Trust design goals</h3>
              <ul className="doc-list">
                <li>
                  <strong>Non-custodial.</strong> PensionRouter and PensionVault should never hold
                  funds in an operator account; the vault holds the worker’s balance and enforces
                  the rules.
                </li>
                <li>
                  <strong>Least authority.</strong> A platform can route pay and add a match, but it
                  cannot withdraw a worker’s vault or change their rate.
                </li>
                <li>
                  <strong>Transparent records.</strong> Every income split, match, withdrawal, and
                  emergency penalty should emit an event so a worker can reconstruct their passbook
                  from chain data.
                </li>
                <li>
                  <strong>No hidden yield.</strong> The product saves contributions and matches. Any
                  future yield integration must be clearly disclosed and opt-in.
                </li>
              </ul>
            </section>

            <section id="roadmap" className="doc-section">
              <p className="eyebrow">07 / Roadmap</p>
              <h2 className="display">
                From preview to a <em>testnet</em> pension.
              </h2>

              <ol className="doc-steps">
                <li className="doc-step">
                  <span className="doc-step__num">01</span>
                  <div>
                    <h4>Done — contracts, testnet, and live mode</h4>
                    <p>
                      PensionRouter, PensionVault, test token prUSD, and PensionFaucet built; 26
                      contract tests pass; deployed to Stellar testnet; frontend live mode wired
                      with wallet signing, real tx links, and faucet claim. IDs, wasm hashes, and
                      transaction hashes are in the docs, README, and
                      contracts/deployments/testnet.json.
                    </p>
                  </div>
                </li>
                <li className="doc-step">
                  <span className="doc-step__num">02</span>
                  <div>
                    <h4>Next — indexer, passkeys, and submission</h4>
                    <p>
                      Reflector FX and Vitest/Playwright tests are done. Next: add an event indexer
                      for full live history, smoke-test normal withdrawal on testnet with a live
                      wallet, submit on DoraHacks, and prototype passkey / smart-account onboarding.
                    </p>
                  </div>
                </li>
                <li className="doc-step">
                  <span className="doc-step__num">03</span>
                  <div>
                    <h4>Later — production readiness</h4>
                    <p>
                      External audit, mainnet readiness, platform onboarding, and only then consider
                      opt-in yield integrations with clear disclosure. The preview does not promise
                      returns.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="doc-callout">
                <strong>Changelog.</strong>
                <p>
                  v0.1 preview (20 Dec 2026): landing page, documentation, worker passbook, platform
                  console, interactive split demo, local demo store, and responsive polish.
                  v0.2 contracts (21 Dec 2026): PensionRouter, PensionVault, test token prUSD; 22
                  tests pass; deployed to Stellar testnet with verified pay, match, and emergency
                  withdrawal transactions. v0.3 live mode: PensionFaucet deployed and funded (26
                  tests pass); frontend wallet connection, live reads/writes, real tx links, and
                  faucet claim wired. v0.4: Reflector fiat FX in live mode (staleness + fallback),
                  18 Vitest unit tests + 4 Playwright e2e tests passing. Event indexer, passkeys,
                  and DoraHacks submission are next.
                </p>
              </div>
            </section>

            <section id="faq" className="doc-section">
              <p className="eyebrow">08 / FAQ</p>
              <h2 className="display">
                Straight answers about the <em>preview</em>.
              </h2>
              <div className="docs-faq">
                {FAQS.map((item) => (
                  <details key={item.q} className="faq-item">
                    <summary>
                      <span>{item.q}</span>
                      <span className="faq-item__plus" aria-hidden="true" />
                    </summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
