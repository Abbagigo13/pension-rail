# PensionRail — DoraHacks Submission Pack

**Hackathon:** Stellar Hacks: Full Orbit (Stellar Development Foundation)  
**Deadline:** 29 December 2026, 20:00 UTC  
**Submit at:** https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail → **Submit Build**

---

## 1. Quick links

| Item | Value |
| --- | --- |
| Project name | `PensionRail` |
| Tagline | `A pension that follows your pay — portable micro-pension for gig workers on Stellar.` |
| GitHub | https://github.com/Abbagigo13/pension-rail |
| Live app | https://pension-rail.vercel.app |
| Documentation | https://pension-rail.vercel.app/documentation |
| Demo video | `[paste Loom / YouTube unlisted link after recording]` |
| Logo (square, 1024×1024) | https://github.com/Abbagigo13/pension-rail/blob/main/brand/logo.png |
| Wordmark (1600×520) | https://github.com/Abbagigo13/pension-rail/blob/main/brand/logo-wordmark.png |
| Team | Solo developer — Abbagigo13 |
| Tags | Payments, DeFi, Stablecoins, Soroban, Rust, Stellar |
| Track (if asked) | Payments / DeFi (hackathon has no required theme) |
| Open source | Yes |

---

## 2. Form fields to fill

| Field | Copy / select |
| --- | --- |
| **Build name** | `PensionRail` |
| **Tagline / one-liner** | `A pension that follows your pay — portable micro-pension for gig workers on Stellar.` |
| **GitHub / GitLab / Bitbucket** | `https://github.com/Abbagigo13/pension-rail` |
| **Website / live demo** | `https://pension-rail.vercel.app` |
| **Docs** | `https://pension-rail.vercel.app/documentation` |
| **Demo video** | paste Loom / YouTube unlisted link |
| **Logo upload** | `brand/logo.png` (local: `C:\Users\PC\Downloads\stellar\pensionrail\brand\logo.png`) |
| **Team members** | Solo developer — Abbagigo13 |
| **Category / tags** | Payments, DeFi, Stablecoins, Soroban, Rust |
| **Track** | Payments (or DeFi if Payments is not offered) |
| **Is it open source?** | Yes |
| **Is it on testnet?** | Yes — Stellar testnet; contract IDs below |

---

## 3. Short description (small field)

```text
PensionRail is a portable micro-pension for gig workers on Stellar. Every payment routed through PensionRouter automatically splits a slice into a non-custodial PensionVault, platforms can add a match, and workers keep a passbook that follows them across platforms. Live on Stellar testnet with Reflector FX, wallet signing, real tx links, and a 100 prUSD faucet. 26 contract tests, 18 unit tests, and 4 e2e tests pass.
```

---

## 4. Full description (copy-paste markdown)

```markdown
# PensionRail — a pension that follows your pay

PensionRail is a portable micro-pension for gig workers, freelancers, and the platforms that pay them. Every Stellar payment routed through PensionRail automatically splits a slice into a non-custodial Soroban retirement vault — before the money reaches the wallet. Platforms can add a match. Workers get a passbook that belongs to them, not to an employer or a bank.

## Problem
Gig workers and freelancers have no employer pension, no automatic savings trigger, and no portable record. Saving is manual, easy to postpone, and existing retirement products are tied to an employer or bank.

## Solution
- Set a contribution rate once (default 5%).
- Income is routed through PensionRouter, which enforces the split at the source: pension slice to PensionVault, rest to the worker wallet.
- Platforms can add a match via match_funds.
- Funds unlock on the retirement date; emergency withdrawals return 90% and retain a 10% penalty.
- Live mode shows balances in local currency via Reflector's fiat oracle with staleness checks and fallback.

## Live on Stellar testnet
- Live demo: https://pension-rail.vercel.app
- Documentation: https://pension-rail.vercel.app/documentation
- Demo mode works without a wallet. Click "Connect testnet" for live reads/writes, wallet signing, real tx links, and a 100 prUSD faucet (24h cooldown).

### Contracts (Stellar testnet)
- Test token prUSD (7 decimals): CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4
- PensionVault: CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS
- PensionRouter: CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H
- PensionFaucet (100 prUSD / 24h): CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF

### Verified testnet transactions
- Router pay 100 prUSD → 95 wallet / 5 vault: 7d705d4a499e50919045f481d582e2fb5c1a6b92e306ff6904fbccb965679abe
- Platform match 2 prUSD: c75dab143f1d3f43e51cee1a2725d65588fdb020cc0759b229380ddf63380bc1
- Emergency withdraw 1 prUSD → 0.9 net / 0.1 penalty: 5d65e6c7a3686763d87a39c4d0f2b05a36bbebd667b0f74171e6e13a22da93a7
- Faucet claim 100 prUSD: d9875dfbfe12e79fc1f82c336af1a5cf5a6d191697a5960f4018cf274dfbb162
- Full metadata, wasm hashes, identities, and tx links: https://github.com/Abbagigo13/pension-rail/blob/main/contracts/deployments/testnet.json

## Why Stellar
Low fees make micro-contributions viable; SEP-41 stablecoins settle contributions and matches; Soroban enforces the rules non-custodially; Reflector provides local-currency display.

## Tech stack
React 19 + Vite 6 + TypeScript 5.9 + React Router 7; hand-written CSS design system ("Modern Passbook"); @stellar/stellar-sdk 17.x + Stellar Wallets Kit 2.8.0; Soroban Rust SDK 30.x; Stellar CLI 30.1.0; Reflector fiat oracle; Vitest + Playwright; Cargo tests.

## Tests
- 26 contract tests pass (4 faucet, 7 router, 12 vault, 3 token), including unauthorized callers.
- 18 Vitest unit tests pass.
- 4 Playwright e2e tests pass (landing/docs, worker flow, platform flow, 390px mobile overflow).
- Testnet smoke flow verified: set rate, set unlock, pay, match, emergency withdrawal, faucet claim.
- Reflector testnet fiat oracle verified (base USD, decimals 14, EUR/GBP prices + timestamps, 6h staleness check).

## How to run locally
```bash
git clone https://github.com/Abbagigo13/pension-rail.git
cd pension-rail
npm install
npm run dev
```
- `npm test`, `npm run test:e2e`, `npm run build`
- Contract tests/build: see contracts/README.md (Windows GNU note included)
- No env vars required; defaults point at the deployed testnet contracts.

## Known limitations / honest status
- Testnet only; contracts are unaudited; no real funds.
- Live ledger shows actions from this browser; full history needs an event indexer (next).
- Live local currency uses Reflector with demo-FX fallback; demo mode uses labelled demo rates.
- Normal withdrawal is covered by contract tests + demo e2e; still needs one live-wallet testnet click-through.
- No passkey/smart-account onboarding yet.
- Not financial advice; no investment returns promised.

## Roadmap
Event indexer for live history → passkey/smart-account onboarding → external audit → mainnet readiness → optional opt-in yield with clear disclosure.
```

---

## 5. If the form asks additional questions

### What did you build during the hackathon?
```text
Built during Stellar Hacks: Full Orbit (Dec 2026): the PensionRail frontend (landing, documentation, worker passbook, platform console), Soroban contracts (PensionRouter, PensionVault, test token, PensionFaucet), 26 contract tests, live testnet wiring with Stellar Wallets Kit, Reflector fiat FX with staleness/fallback, and Vitest/Playwright tests.
```

### What is next?
```text
Event indexer for full live passbook history, passkey/smart-account onboarding, one live-wallet normal-withdrawal smoke test, route-level code splitting for the wallet bundle, external audit, and mainnet readiness.
```

### How do judges try it?
```text
Open https://pension-rail.vercel.app/worker. Demo mode works immediately without a wallet: click Simulate income, then Settings / Emergency withdrawal. For live testnet mode: click Connect testnet, choose Albedo (no install) or Varial (freighter.app), switch to Testnet, fund testnet XLM with Friendbot, click Get 100 test prUSD, then send a test payment and open the real tx link. Open /platform to pay a worker with a 2% match. Docs: https://pension-rail.vercel.app/documentation. Contracts and tx hashes: contracts/deployments/testnet.json.
```

---

## 6. Proof: contracts + verified transactions

### Contracts (Stellar testnet)

| Contract | ID | Wasm hash |
| --- | --- | --- |
| Test token `prUSD` (7 decimals) | `CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4` | `b4b35c6bcdded7680dd937542eebb96b8af796609aaacbc93b2f8cbc9326965d` |
| PensionVault | `CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS` | `92c21b657379c095aa12670e8c23c97a14e9d1e235c910df768ceee765dd75f6` |
| PensionRouter | `CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H` | `bb709d39cb7bb582f6ce25e76facd9176bffaba5a08a51f3a4af3bde7657e6ba` |
| PensionFaucet | `CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF` | `4515afb1c2c101bd4b1439cf066e9a22b6f08b8cf766ee41f6d93bd9f3f53e9a` |

### Transactions

| Action | Transaction |
| --- | --- |
| `set_router` (one-time admin) | `8d85f591351e31caea02e31714879c9058334b99e687894dd52fde0750bf79ee` |
| `mint` 10,000 prUSD to platform | `c68b52ffd214f7de6c7429544176f9d225f532c923e0d57afd7aa2229a24ae04` |
| `set_rate` 500 bps | `3aae2b2f832cf6120c99c003b65295f3ee40a22936e111d534138c51a2c10d25` |
| `set_unlock` (30 days) | `53776f8131a26ee880d6031bedc5f85fe90a74d0100d49096a15bf03b98c0910` |
| Router `pay` 100 prUSD → 95 wallet / 5 vault | `7d705d4a499e50919045f481d582e2fb5c1a6b92e306ff6904fbccb965679abe` |
| Platform `match_funds` 2 prUSD | `c75dab143f1d3f43e51cee1a2725d65588fdb020cc0759b229380ddf63380bc1` |
| Emergency withdraw 1 prUSD → 0.9 net / 0.1 penalty | `5d65e6c7a3686763d87a39c4d0f2b05a36bbebd667b0f74171e6e13a22da93a7` |
| Fund faucet 5,000 prUSD | `d85306d6b401b2840644d07855e30f4e2f2ce7a4c64ab16f636debd4b468e9e2` |
| Faucet claim 100 prUSD (tester) | `d9875dfbfe12e79fc1f82c336af1a5cf5a6d191697a5960f4018cf274dfbb162` |

Explorer: `https://stellar.expert/explorer/testnet/tx/<hash>`  
Machine-readable metadata: `contracts/deployments/testnet.json`

---

## 7. Demo video script (90 seconds)

Record at 1080p, browser 100% zoom. Before recording: connect wallet, claim faucet once, and open `/worker` with a small prUSD balance ready so you don’t wait on chain confirmations.

| Time | Screen / action | Voiceover |
| --- | --- | --- |
| 0:00–0:08 | Landing hero + passbook card | “Gig workers get paid piece by piece — no employer pension, no automatic savings, no portable record.” |
| 0:08–0:18 | Scroll to “The split happens before you can spend it” | “PensionRail puts the pension split at the payment rail. Every Stellar payment automatically sends a slice into a non-custodial retirement vault. Platforms can add a match.” |
| 0:18–0:30 | Move split calculator: $100, 5%, 2% match | “A hundred dollars at five percent sends ninety-five to your wallet and five to your vault. A two percent platform match adds two more — seven dollars into the future.” |
| 0:30–0:38 | Click **Documentation** in nav, show `/documentation` briefly, go back | “The docs are public and honest about what is live versus what is next.” |
| 0:38–0:52 | `/worker` → **Connect testnet** → Albedo/Varial → connected header + live passbook | “Live mode connects a Stellar wallet and reads the vault directly from testnet. One click gives a hundred test prUSD from the faucet.” |
| 0:52–1:06 | **Get 100 test prUSD** → **Settings** 5% + 1 minute unlock → sign; **Send test payment** $50 → sign; show toast + ledger | “Set your rate and unlock date on-chain. Send a test payment: fifty prUSD splits into forty-seven-fifty for the wallet and two-fifty into the vault. Real transaction hashes are linked in the ledger.” |
| 1:06–1:16 | Show lock/withdraw or emergency withdrawal preview (10% penalty) | “At unlock you can withdraw normally. Before then, an emergency withdrawal returns ninety percent and keeps a ten-percent penalty.” |
| 1:16–1:28 | `/platform` → **Pay income** 10 prUSD + 2% match → sign → activity shows two tx links | “On the platform side, one action pays a worker and adds a match — two real on-chain transactions, two passbook entries.” |
| 1:28–1:38 | Architecture / contract IDs / README | “PensionRouter, PensionVault, a test token, and a faucet are live on Stellar testnet. Twenty-six contract tests, eighteen unit tests, four end-to-end tests pass. Testnet only, unaudited, no real funds.” |
| 1:38–1:45 | End card: repo + live URL | “PensionRail — a pension that follows your pay. Repo and live demo in the submission.” |

**Recording tips:** use Loom/OBS; upload as YouTube unlisted or Loom; never show seed phrases or private keys; cut wallet popup waits; keep it under 2 minutes.

---

## 8. Pre-submit checklist

- [ ] Vercel deployed commit `7636a0a` or newer; hard-refresh https://pension-rail.vercel.app
- [ ] `/worker` live mode shows Reflector FX source + last-updated
- [ ] `/documentation` loads from landing nav
- [ ] `/worker` and `/platform` work on refresh (SPA rewrite)
- [ ] Logo uploaded (`brand/logo.png`)
- [ ] Demo video recorded + link pasted
- [ ] GitHub link + live URL + description filled
- [ ] Contract IDs + tx hashes included
- [ ] No secrets, seed phrases, identity TOMLs, or `.env.local` uploaded
- [ ] Submit on DoraHacks before **29 Dec 2026, 20:00 UTC**

---

## 9. Secret safety reminder

Only public data belongs in the submission: contract IDs, public `G…` addresses, tx hashes, RPC URLs, and `.env.example` defaults. Never include Stellar secret keys (`S…`), seed phrases, identity files, or `.env.local`.

---

## 10. X / Twitter thread (9 posts)

All posts are under 280 characters, even counting full URLs. Post as a reply chain.

### 1/9
```text
Gig workers get paid piece by piece. No employer pension. No automatic savings. No portable record.

Meet PensionRail - a pension that follows your pay, built on Stellar.

Thread:
```

### 2/9
```text
The problem:
- No employer plan for riders, drivers, freelancers
- Saving is manual and easy to postpone
- Savings records do not travel when you switch platforms

The best time to save is the moment you get paid.
```

### 3/9
```text
PensionRail puts the split at the payment rail.

Set a rate once (default 5%). Every payment through PensionRouter sends the pension slice to your non-custodial PensionVault and the rest to your wallet. Platforms can add a match.
```

### 4/9
```text
Example: $100 payment at 5% + 2% platform match

-> $95 to your wallet
-> $5 to your pension vault
-> +$2 match
= $7 into your future, automatically

Unlocks at retirement. Emergency withdrawal returns 90% and keeps a 10% penalty.
```

### 5/9
```text
Live on Stellar testnet:
- PensionRouter, PensionVault, prUSD test token + faucet
- Connect Albedo or Varial, claim 100 test prUSD, send a payment, see real tx links
- Local value via Reflector fiat oracle with staleness checks

https://pension-rail.vercel.app
```

### 6/9
```text
Verified testnet contracts:
Vault: CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS
Router: CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H
Token: CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4
```

### 7/9
```text
Built for Stellar:
- Soroban contracts for split + vault rules
- SEP-41 stablecoin
- Reflector fiat FX
- Stellar Wallets Kit live mode
- 26 contract tests, 18 unit tests, 4 Playwright e2e tests passing

Testnet only, unaudited, no real funds.
```

### 8/9
```text
Try it:
1. https://pension-rail.vercel.app/worker
2. Demo: Simulate income
3. Live: Connect testnet -> Get 100 test prUSD -> Send test payment
4. /platform: pay a worker + 2% match

Docs: https://pension-rail.vercel.app/documentation
```

### 9/9
```text
Code + docs:
https://github.com/Abbagigo13/pension-rail
https://pension-rail.vercel.app

Built for Stellar Hacks: Full Orbit. Feedback welcome!
```

**Optional media attachments:**
- Tweet 1: `brand/logo.png` or `brand/logo-wordmark.png`
- Tweet 4: screenshot of the split calculator
- Tweet 5/8: screenshot of live worker passbook showing Reflector FX + tx link

