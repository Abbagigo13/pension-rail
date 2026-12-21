# PensionRail

**A pension that follows your pay.**

PensionRail is a portable micro-pension for gig workers, freelancers, and the platforms that pay them. Every payment routed through PensionRail automatically splits a slice into a non-custodial retirement vault on Stellar — before the money reaches the wallet. Platforms can add a match. Workers get a passbook that belongs to them, not to an employer or a bank.

> **Status:** v0.4 — frontend demo + live Stellar testnet mode + deployed contracts + Reflector FX + automated frontend tests.  
> **Testnet contracts:** token `CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4` · vault `CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS` · router `CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H` · faucet `CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF`  
> **UI:** demo mode by default; click **Connect testnet** for live on-chain reads/writes, wallet signing, real tx links, the 100 prUSD faucet, and Reflector fiat FX. 26 contract tests + 18 unit tests + 4 Playwright e2e tests pass.  
> **Hackathon:** Stellar Hacks: Full Orbit (submission deadline: 29 Dec 2026, 20:00 UTC).

---

## For judges — explore the platform in 3 minutes

**Live app:** https://pension-rail.vercel.app · **Docs:** https://pension-rail.vercel.app/documentation · **Repo:** https://github.com/Abbagigo13/pension-rail

### Fastest path — demo mode (no wallet needed)
1. Open `/` and scroll the landing page: problem → split calculator → how it works → architecture → FAQ. Click **Documentation** in the nav.
2. Open `/worker` → **Simulate income** → $100 → **Add payment**. Expected: wallet +$95, vault +$5 (at 5%), balance $117.60 → $122.60, new ledger entry.
3. Try **Settings** → unlock **1 minute (demo shortcut)** → Save, then **Emergency withdrawal** → see the 10% penalty / 90% net preview.
4. Open `/platform` → **Pay income** for Amara with the 2% match on → see two new ledger entries and activity; return to `/worker` to see them in the passbook.

### Live testnet path (real transactions)
1. Open `/worker` → click **Connect testnet** in the header → choose **Albedo** (no install) or **Varial** (install from https://www.freighter.app/). Switch the wallet to **Testnet**.
2. Copy your `G…` address and fund testnet XLM for fees: `https://friendbot.stellar.org/?addr=YOUR_G_ADDRESS`.
3. Click **Get 100 test prUSD** (faucet — 100 prUSD per wallet per 24h).
4. Worker flow: **Settings** → 5% + unlock **1 minute (demo shortcut)** → sign → **Send test payment** $50 → sign. Expected: $47.50 wallet / $2.50 vault, real tx link in the ledger. Wait for unlock → **Withdraw at unlock**; or use **Emergency withdrawal** to see 90% net / 10% penalty.
5. Platform flow: open `/platform` (same wallet connected) → target defaults to your address; optionally paste the seeded worker `GCVDCCVVILNXUBQXFFHLJQF5BTLO5WLILQBAOZUL67TR7PFE3II62ZIG` → **Pay income** 10 prUSD with 2% match → sign pay + match → activity shows two real tx links.
6. Click any **Tx · …** link to verify the transaction on Stellar Expert. In live worker mode the local-currency line shows **Reflector FX** with source + last-updated time (6h staleness check, demo fallback).

### Contracts to verify (Stellar testnet)
| Contract | ID |
| --- | --- |
| Test token `prUSD` (7 decimals) | `CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4` |
| PensionVault | `CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS` |
| PensionRouter | `CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H` |
| PensionFaucet (100 prUSD / 24h) | `CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF` |

**Verified transactions, wasm hashes, and identities:** [`contracts/deployments/testnet.json`](./contracts/deployments/testnet.json) · **Submission pack:** [`submission.md`](./submission.md).

### What to look for against the rubric
- **Working product:** live reads/writes, wallet signing, real tx links, faucet, Reflector FX; full demo mode without a wallet.
- **Innovation:** payment-triggered portable micro-pension with platform match, emergency rules, local-currency view, and passbook.
- **Market fit:** a specific problem for gig workers and platforms — no employer plan, no automatic trigger, no portability.
- **Code quality:** 26 contract tests, 18 Vitest unit tests, 4 Playwright e2e tests, clear docs, honest limitations.

**Honest status:** Stellar testnet only · contracts unaudited · no real funds · demo mode is local · live ledger shows this browser’s actions until an event indexer is added · no passkey onboarding yet · not financial advice.

---

## The problem

Gig work pays now. Retirement is a later problem — until it isn’t.

Delivery riders, ride-hailing drivers, and freelancers earn irregular income with no employer pension. Saving is manual, easy to postpone, and the retirement products that exist are tied to an employer or a bank. A worker can change platforms, countries, and income levels without ever getting a payroll deduction, a match, or a portable savings record.

Three specific gaps:

1. **No employer plan.** Gig platforms pay for work, not for retirement. There is no payroll deduction and no pension administrator waiting for the worker.
2. **No automatic trigger.** Savings apps wait for the worker to remember. By the time a transfer happens, the money has usually been budgeted somewhere else.
3. **No portability.** When a worker changes platforms or countries, their savings record should not reset — but today it usually does, or never existed.

Pension coverage gaps among informal and gig workers are well documented in global social-protection research (see [ILO World Social Protection Report](https://www.ilo.org/publications/flagship-reports/world-social-protection-report-2024-26)). PensionRail treats this as a product-design problem first: make saving automatic at the moment of payment, and make the record portable.

---

## The solution

PensionRail puts the retirement split at the payment rail itself.

1. **Set a rate once.** The worker chooses a contribution rate (default 5%; adjustable in Settings).
2. **Get paid through PensionRouter.** Income is routed through a small Soroban router that enforces the split at the source: the pension slice goes to the worker’s vault, the rest to the worker’s wallet.
3. **Platforms add a match.** A platform or client can contribute a separate match into the same vault. It is recorded as its own passbook entry.
4. **Unlock later — or handle an emergency.** Funds unlock on the retirement date. Before then, an emergency withdrawal returns 90% and retains a 10% penalty.

**Example:** a $100 payment at 5% sends $95 to the wallet and $5 to the pension vault. A 2% platform match adds $2, so the vault gains $7. At the preview’s labelled demo EUR rate, $7 is shown as approximately €6.44. No investment returns are assumed.

---

## Who it is for

- **Gig workers and freelancers** — delivery riders, ride-hailing drivers, remote contractors, and creators paid in stablecoins or through platforms.
- **Platforms and DAOs** — companies that pay contributors and want a real retention benefit without setting up a pension fund or a custodian.
- **Future distribution partners** — wallets, anchors, and payroll tools that want to offer a portable savings primitive.

**Personas in the preview:** Amara Okafor (delivery rider, Madrid), Diego Santos (ride-hailing driver, London), Mina Park (freelance designer, Tokyo), Tobi Adeyemi (delivery rider, Dublin), and the demo platform Orbit Couriers.

---

## Why Stellar, and why this approach

- **Low fees make micro-contributions viable.** A 5% slice of a $20 payout is $1; on a high-fee rail that does not work. Stellar’s low-cost payments make small, frequent contributions practical.
- **Stablecoins settle the pension slice.** SEP-41 tokens give a programmable unit of account for contributions and matches.
- **Soroban enforces the rules.** The router and vault can enforce the split, unlock date, and emergency penalty without a custodian.
- **Oracles make the balance legible.** Reflector’s fiat oracle can show the vault in the money a worker actually thinks in.
- **The difference is the trigger.** PensionRail is not a separate savings app that asks for discipline. It is embedded in the payment flow, and the record follows the worker across platforms.

---

## What works today (v0.1 preview)

- **Landing page** (`/`) — problem, interactive split calculator, how it works, features, use cases, platform banner, architecture diagram, FAQ, CTA, moving particle background.
- **Documentation page** (`/documentation`) — project overview, build status, how it works, features, architecture, data model, API tables, getting started, security and limits, roadmap, FAQ.
- **Worker passbook** (`/worker`) — passbook summary, lock status, contribution stats, ledger with filters, simulate income, settings (rate + unlock date including a 1-minute demo shortcut), normal and emergency withdrawal modals, projection, empty states, toasts, local persistence.
- **Platform console** (`/platform`) — cohort stats, enrolled workers, pay income with optional 2% match, add match modal, recent activity, reset demo data.
- **Demo store** — four demo workers, income splits, matches, withdrawals, activity, stored in browser `localStorage` under `pensionrail-demo-v3`.
- **Honesty labels** — every preview screen states that it is a preview with demo data and no real funds.

## What is built on-chain (v0.2)

- **PensionVault** deployed on Stellar testnet: rate, unlock, balance, contributions, matches, normal/emergency withdrawals, penalty pool, events.
- **PensionRouter** deployed on Stellar testnet: splits payments at source, sends the wallet share, deposits the pension share, emits an income event.
- **Test token** (`prUSD`, 7 decimals) deployed on Stellar testnet for demo seeding.
- **Faucet** deployed and funded: any connected testnet wallet can claim 100 prUSD every 24h.
- **26 contract tests pass** (4 faucet, 7 router, 12 vault, 3 token), including unauthorized-caller checks.
- **Live testnet smoke flow verified:** set rate, set unlock, router pay, platform match, emergency withdrawal, faucet claim; balances reconcile.
- **Frontend live mode implemented:** `Connect testnet` (Albedo / Varial-Freighter / xBull / Lobstr / Rabet) switches worker and platform dashboards to on-chain reads and wallet-signed transactions with real tx links; demo mode remains the default. Faucet button claims 100 prUSD / 24h.
- **Reflector fiat FX wired in live mode:** EUR/GBP etc. read from Reflector’s testnet fiat oracle with `decimals()`, timestamp freshness check (6h max), source + last-updated display, and labelled demo-FX fallback when unavailable.
- **Automated frontend tests:** 18 Vitest unit tests + 4 Playwright e2e tests pass (landing/docs, worker flow, platform flow, mobile overflow).
- Contract IDs, wasm hashes, identities, and tx hashes: [Testnet deployment](#testnet-deployment-stellar-testnet) and [`contracts/deployments/testnet.json`](./contracts/deployments/testnet.json).

## What is still next

This is important for judges and contributors:

- **No event indexer yet.** Live-mode ledger shows actions from this browser; full on-chain history needs an indexer.
- **Normal-withdraw testnet smoke test** is covered by contract tests and e2e demo flow, but should still be clicked through once with a live wallet (set 1-minute unlock, wait, withdraw).
- **No passkey/smart-account onboarding yet.** Planned next.
- **Bundle size:** wallet kit makes the JS bundle ~1.2 MB (~310 KB gzip); route-level code splitting is a polish item.
- **No audit/mainnet.** Testnet only, unaudited, no real funds.

---

## How it works

```
Income source (platform / client)
        │
        ▼
  PensionRouter ──► enforces the split
        │
        ├──► Worker wallet      (rest of payment)
        └──► PensionVault       (contribution + match)
                  │
                  ├──► unlock at retirement date
                  └──► emergency withdrawal: 90% net, 10% penalty

Reflector fiat oracle ──► local-currency view (planned on testnet)
```

In the preview, the same flow is mirrored in `src/store/PensionStore.tsx` with local demo state. The contracts are deployed on Stellar testnet; wiring the preview actions to those contracts is the next step.

---

## Testnet deployment (Stellar testnet)

Network: `Test SDF Network ; September 2015` · RPC: `https://soroban-testnet.stellar.org`

| Contract | Testnet ID | Wasm hash |
| --- | --- | --- |
| Test token `prUSD` (7 decimals) | `CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4` | `b4b35c6bcdded7680dd937542eebb96b8af796609aaacbc93b2f8cbc9326965d` |
| PensionVault | `CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS` | `92c21b657379c095aa12670e8c23c97a14e9d1e235c910df768ceee765dd75f6` |
| PensionRouter | `CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H` | `bb709d39cb7bb582f6ce25e76facd9176bffaba5a08a51f3a4af3bde7657e6ba` |
| Faucet (`claim` 100 prUSD / 24h) | `CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF` | `4515afb1c2c101bd4b1439cf066e9a22b6f08b8cf766ee41f6d93bd9f3f53e9a` |

**Demo identities (testnet only, no real funds):**

- Admin: `GDKZZ6ATJVBDFFAI3SQJ5J6LTQSIF4CM45UFJ2RYAOKM52JUZQE2L72K`
- Platform: `GCZLJF6EVXSJLMBY7Y6KF65YN7JMDQPK73WMUJWQSCQAYLQ7IT6IHEHM`
- Worker: `GCVDCCVVILNXUBQXFFHLJQF5BTLO5WLILQBAOZUL67TR7PFE3II62ZIG`

**Verified testnet transactions:**

| Action | Transaction |
| --- | --- |
| Deploy token | [`581f9096…09b35`](https://stellar.expert/explorer/testnet/tx/581f9096c20f80454b6e6347d99bb24fae603afe93c9157e1fdfe99129709b35) |
| Deploy vault | [`97be2b58…625f4d`](https://stellar.expert/explorer/testnet/tx/97be2b5844b14bc5d9c2c51ed27c0cfa0af0262939448051b00274c4e3625f4d) |
| Deploy router | [`a1f808b7…c68cb`](https://stellar.expert/explorer/testnet/tx/a1f808b7a03611dd8f02e28a50e7edbbee9798f85ec0b7986f4b7190684c68cb) |
| `set_router` (one-time admin) | [`8d85f591…f79ee`](https://stellar.expert/explorer/testnet/tx/8d85f591351e31caea02e31714879c9058334b99e687894dd52fde0750bf79ee) |
| `mint` 10,000 prUSD to platform | [`c68b52ff…4ae04`](https://stellar.expert/explorer/testnet/tx/c68b52ffd214f7de6c7429544176f9d225f532c923e0d57afd7aa2229a24ae04) |
| `set_rate` 500 bps | [`3aae2b2f…10d25`](https://stellar.expert/explorer/testnet/tx/3aae2b2f832cf6120c99c003b65295f3ee40a22936e111d534138c51a2c10d25) |
| `set_unlock` (30 days) | [`53776f81…c0910`](https://stellar.expert/explorer/testnet/tx/53776f8131a26ee880d6031bedc5f85fe90a74d0100d49096a15bf03b98c0910) |
| Router `pay` 100 prUSD → 95 wallet / 5 vault | [`7d705d4a…679abe`](https://stellar.expert/explorer/testnet/tx/7d705d4a499e50919045f481d582e2fb5c1a6b92e306ff6904fbccb965679abe) |
| Platform `match_funds` 2 prUSD | [`c75dab14…380bc1`](https://stellar.expert/explorer/testnet/tx/c75dab143f1d3f43e51cee1a2725d65588fdb020cc0759b229380ddf63380bc1) |
| Emergency withdraw 1 prUSD → 0.9 net / 0.1 penalty | [`5d65e6c7…2da93a7`](https://stellar.expert/explorer/testnet/tx/5d65e6c7a3686763d87a39c4d0f2b05a36bbebd667b0f74171e6e13a22da93a7) |
| Fund faucet with 5,000 prUSD | [`d85306d6…68e9e2`](https://stellar.expert/explorer/testnet/tx/d85306d6b401b2840644d07855e30f4e2f2ce7a4c64ab16f636debd4b468e9e2) |
| Faucet claim 100 prUSD (tester) | [`d9875dfb…fbb162`](https://stellar.expert/explorer/testnet/tx/d9875dfbfe12e79fc1f82c336af1a5cf5a6d191697a5960f4018cf274dfbb162) |

**Post-flow state:** vault balance `6.0 prUSD` (5 contributed + 2 matched − 1 emergency), penalty pool `0.1 prUSD`, worker token balance `95.9 prUSD` (95 wallet + 0.9 emergency net), vault token balance `6.1 prUSD`; faucet holds `4,900 prUSD` after funding and one test claim. Full metadata in [`contracts/deployments/testnet.json`](./contracts/deployments/testnet.json) and [`contracts/README.md`](./contracts/README.md).

---

## How to run

**Prerequisites:** Node.js 22.12+ and npm. (Built with Node 24.16.0 and npm 11.13.0.)

```bash
cd pensionrail
npm install
npm run dev
```

Open **http://localhost:5173**.

**One command to start the demo:** `npm run dev`

**Environment variables:** none required for the preview (no secrets, no `.env`). Planned testnet variables are listed in [`4.setup.md`](./4.setup.md) and [`7.integration.md`](./7.integration.md).

### Build and preview

```bash
npm run build
npm run preview
# production preview at http://localhost:4173
```

### Contracts (testnet phase)

```powershell
cd contracts
$env:RUSTFLAGS='-C link-arg=-Wl,--exclude-all-symbols'
cargo +stable-x86_64-pc-windows-gnu test
$env:STELLAR_CLI_VERSION='30.1.0'
cargo +stable-x86_64-pc-windows-gnu build --target wasm32v1-none --release
```

Deployed testnet contracts are listed above; deployment steps and the Windows linker workaround are in [`contracts/README.md`](./contracts/README.md) and [`4.setup.md`](./4.setup.md).

### Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/documentation` | Documentation overview |
| `/worker` | Worker passbook (demo account: Amara) |
| `/platform` | Platform console (demo platform: Orbit Couriers) |

### Reset demo data

Click **Reset demo data** in the Platform console, or open Worker passbook → **Settings** → **Reset demo data**. Demo state lives in `localStorage` under `pensionrail-demo-v3`.

### Environment variables

**None required for the preview.** Planned testnet variables (not read yet) are listed in `4.setup.md` and `7.integration.md`. Never commit secrets.

---

## Architecture

- **Frontend:** React 19 + Vite 6 + TypeScript 5.9 + React Router 7 + Lucide icons. Hand-written CSS design system (no UI framework).
- **State:** React context store (`src/store/PensionStore.tsx`) + `localStorage` demo persistence.
- **Data helpers:** `src/lib/pension.ts` (split, penalty, balance, contribution, match, withdrawal calculations), `src/lib/format.ts` (money/date/percent formatting).
- **Demo data:** `src/data/demo.ts` (workers, entries, activity, FX demo rates).
- **Design identity:** “Modern passbook” — warm paper, ink, burnt orange, Fraunces/Manrope/DM Mono, ledger lines, stamps, receipts.
- **Planned on-chain:** `PensionRouter` (enforces split), `PensionVault` (holds balance, lock, emergency rules, events), SEP-41 test token, Reflector fiat oracle, Stellar Wallets Kit, later Smart Account Kit.

Full detail: [`8.architecture.md`](./8.architecture.md).

### Project structure

```
pensionrail/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── vercel.json
├── e2e/pensionrail.spec.ts
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── pages/
│   │   ├── Landing.tsx
│   │   ├── Documentation.tsx
│   │   ├── WorkerDashboard.tsx
│   │   ├── PlatformDashboard.tsx
│   │   └── LivePlatformConsole.tsx
│   ├── components/
│   │   ├── Logo.tsx
│   │   ├── SiteNav.tsx
│   │   ├── DashboardHeader.tsx
│   │   ├── Footer.tsx
│   │   ├── PassbookCard.tsx
│   │   ├── SplitDemo.tsx
│   │   ├── ParticleField.tsx
│   │   ├── Modal.tsx
│   │   ├── Reveal.tsx
│   │   └── Toast.tsx
│   ├── store/
│   │   ├── PensionStore.tsx
│   │   └── WalletStore.tsx
│   ├── lib/
│   │   ├── format.ts
│   │   ├── pension.ts
│   │   ├── stellar.ts
│   │   └── useNow.ts
│   ├── data/
│   │   └── demo.ts
│   └── styles/
│       ├── base.css
│       ├── landing.css
│       ├── dashboard.css
│       └── docs.css
├── .env.example
├── contracts/
│   ├── README.md
│   ├── Cargo.toml
│   ├── deployments/testnet.json
│   ├── test_token/
│   ├── pension_vault/
│   ├── pension_router/
│   └── faucet/
├── README.md
├── 1prd.md
├── 2.security.md
├── 3.agents.md
├── 4.setup.md
├── 5.implementation.md
├── 6.testing.md
├── 7.integration.md
├── 8.architecture.md
└── design.md
```

---

## Documentation index

| File | What it covers |
| --- | --- |
| [`1prd.md`](./1prd.md) | Product requirements: problem, users, alternatives, gap, solution, journeys, requirements, MVP, metrics, risks, roadmap |
| [`2.security.md`](./2.security.md) | Security and threat model, trust boundaries, preview limits, planned on-chain controls |
| [`3.agents.md`](./3.agents.md) | Self-contained instructions for coding agents, conventions, file map, next steps, acceptance criteria |
| [`4.setup.md`](./4.setup.md) | Setup, run commands, toolchain, env vars, demo reset, costs, troubleshooting |
| [`5.implementation.md`](./5.implementation.md) | What is built, file-by-file implementation, formulas, next contract plan |
| [`6.testing.md`](./6.testing.md) | Current verification, preview test matrix, planned unit/contract/e2e tests, demo script |
| [`7.integration.md`](./7.integration.md) | Current and planned integrations: Stellar RPC, SEP-41, contracts, Reflector oracle, wallets |
| [`8.architecture.md`](./8.architecture.md) | System context, frontend and on-chain architecture, data flow, data model, decisions |
| [`design.md`](./design.md) | Visual identity, design system, layout architecture, interaction design, accessibility |
| [`contracts/README.md`](./contracts/README.md) | Contract interfaces, build/test/deploy commands, Windows linker note, testnet deployment |
| [`contracts/deployments/testnet.json`](./contracts/deployments/testnet.json) | Machine-readable testnet IDs, wasm hashes, identities, balances, tx hashes |
| [`README.md`](./README.md) | This overview, quick start, features, limitations, hackathon context |

---

## Testing

Current gates:

```bash
npm run build
npm test
npm run test:e2e
```

```powershell
cd contracts
$env:RUSTFLAGS='-C link-arg=-Wl,--exclude-all-symbols'
cargo +stable-x86_64-pc-windows-gnu test
```

- **Contracts:** 26 tests passed (4 faucet, 7 router, 12 vault, 3 token), including unauthorized-caller checks.
- **Testnet smoke flow:** verified end-to-end with the transactions linked above; balances reconcile. Reflector testnet fiat oracle read verified (`base = USD`, `decimals = 14`, EUR/GBP prices + timestamps).
- **Frontend unit tests:** 18 Vitest tests pass (`pension.ts`, `format.ts`, `symbol.ts`).
- **Frontend e2e:** 4 Playwright tests pass (landing → docs, worker demo flow, platform demo flow, 390px mobile overflow check).
- **Frontend build:** `npm run build` passes; live-mode reads/writes verified with `@stellar/stellar-sdk` scripts against testnet (`balance`, `quote`, `prepareTransaction` → sign → send `set_rate`).

---

## Integrations

**Integrated now:**

- React Router, Lucide icons, Google Fonts, browser `localStorage` (demo mode).
- **Stellar testnet contracts deployed:** test token `prUSD`, PensionVault, PensionRouter, PensionFaucet (IDs above).
- **Frontend live mode:** `@stellar/stellar-sdk` 17.x + `@creit.tech/stellar-wallets-kit` 2.8.0 (Albedo, Varial/Freighter, xBull, Lobstr, Rabet); live reads, signed writes, tx links, faucet claim.
- **Reflector fiat oracle (testnet):** live-mode local-currency display reads the fiat exchange-rate feed with decimals + staleness checks and demo fallback.
- **Tests:** Vitest 18 + Playwright 4 + Cargo 26.
- Stellar CLI 30.1.0, Soroban Rust SDK 30.x, Protocol 30 testnet.

**Next (not wired yet):**

- Event indexer for full live ledger history.
- **Smart Account Kit** passkeys.
- Route-level code splitting for the wallet bundle.

Details and addresses: [`7.integration.md`](./7.integration.md).

---

## Security and limitations

- Contracts are deployed on **Stellar testnet only**; **unaudited**; **no real funds**.
- Demo mode is local only; **live mode broadcasts real testnet transactions signed by your wallet**. Testnet XLM/prUSD only.
- Local-currency values use **labelled demo FX rates**, not live oracle data (even in live mode).
- The preview does **not invest funds, promise returns, or provide financial advice**.
- On-chain design is non-custodial: worker auth for rate/unlock/withdraw, one-time router setup, router-only deposits, 10% emergency penalty, penalty pool, events, checked arithmetic, faucet cooldown. See [`2.security.md`](./2.security.md) and [`contracts/README.md`](./contracts/README.md).

---

## Roadmap

1. **Done — contracts and testnet:** built `PensionRouter`, `PensionVault`, test token `prUSD`, and `PensionFaucet`; 26 Rust/Soroban tests pass; deployed to Stellar testnet with contract IDs and transaction hashes published above and in `contracts/deployments/testnet.json`.
2. **Done — live UI + Reflector + tests:** `src/lib/stellar.ts` + `WalletStore` + live worker/platform modes; wallet signing, real tx hashes/explorer links, faucet claim, Reflector fiat FX with staleness/fallback, Vitest + Playwright tests.
3. **Then — onboarding and data:** event indexer, passkey/smart-account onboarding with policies, platform onboarding.
4. **Later — production readiness:** external audit, mainnet readiness, and only then consider opt-in yield integrations with clear disclosure.

---

## Hackathon: Stellar Hacks: Full Orbit

- **Event:** Stellar Hacks: Full Orbit (Stellar Development Foundation on DoraHacks)
- **Deadline:** 29 December 2026, 20:00 UTC
- **Prize pool:** $10,000 in XLM, top ten projects
- **Judging (100 points):** Working product 30 · Innovation 25 · Market fit 25 · Code quality 20
- **Submission requirements:** public open-source repo with README; runs on Stellar testnet or mainnet with contract IDs or transaction hashes; clear “How to run” instructions; demo video optional.

### Rubric mapping

| Criterion | How PensionRail addresses it |
| --- | --- |
| Working product (30) | Complete frontend preview with landing, docs, worker, platform, interactive split, persistence, responsive states; Soroban contracts deployed on Stellar testnet with verified transactions; live mode wired to real contract reads/writes + faucet |
| Innovation (25) | Payment-triggered portable micro-pension with platform match, emergency rules, local-currency view, and on-chain passbook — not a generic savings app |
| Market fit (25) | Serves gig workers and platforms with a real, specific problem: no employer plan, no automatic trigger, no portability |
| Code quality (20) | Strict TypeScript, pure calculation helpers, clear store API, component structure, 18 passing contract tests, honest documentation, test plan |

### Honest submission status

- [x] Open-source project with full source and README
- [x] Clear “How to run” section (this README + `3.agents.md` + `4.setup.md`)
- [x] Runs as a frontend preview on localhost
- [x] Contracts deployed on Stellar testnet with contract IDs / transaction hashes (see [Testnet deployment](#testnet-deployment-stellar-testnet))
- [x] Contract tests pass (26 tests)
- [x] Frontend actions wired to real contract transactions in live mode (demo mode remains default)
- [x] Reflector FX oracle wired in live mode (staleness + fallback)
- [x] Automated frontend tests (18 Vitest + 4 Playwright)
- [ ] DoraHacks submission form + optional demo video — **next step**

---

## Sources and official references

- [Stellar Hacks: Full Orbit — DoraHacks](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail)
- [Stellar developer docs](https://developers.stellar.org/)
- [Stellar Protocol 30 “Bell” upgrade guide](https://stellar.org/blog/developers/bell-protocol-30-upgrade-guide)
- [Stellar oracles and deployed addresses](https://developers.stellar.org/docs/data/oracles/oracle-providers)
- [Reflector oracle](https://reflector.network/)
- [Stellar Wallets Kit](https://stellarwalletskit.dev/)
- [Smart Account Kit](https://github.com/stellar/smart-account-kit)
- [ILO World Social Protection Report 2024–26](https://www.ilo.org/publications/flagship-reports/world-social-protection-report-2024-26)

---

## License

Open-source submission project for Stellar Hacks: Full Orbit. Add a `LICENSE` file before public submission if required by the repository host.
