# 1. Product Requirements Document (PRD)

**Product:** PensionRail — a portable micro-pension for gig workers  
**Version:** v0.1 preview  
**Date:** 20 December 2026  
**Hackathon:** Stellar Hacks: Full Orbit  
**Status:** Frontend demo + live testnet mode + Reflector FX + automated tests built; Soroban contracts + faucet deployed on Stellar testnet (26 contract tests, 18 unit, 4 e2e); event indexer, passkeys, and DoraHacks submission are next.

---

## 1. Summary

PensionRail is a retirement savings product embedded in the payment flow. When a gig worker, freelancer, or contractor receives income through PensionRail, a chosen percentage is automatically routed into a non-custodial Soroban vault before the rest lands in their wallet. Platforms can add a match. Workers keep a portable passbook across platforms.

The product is built for Stellar because micro-contributions require low fees, fast settlement, programmable stablecoins, and an oracle for local-currency context.

---

## 2. Problem statement

### 2.1 Who experiences the problem

- Delivery riders, ride-hailing drivers, and couriers paid per job.
- Freelancers and remote contractors paid by clients or platforms.
- Platforms and DAOs that pay contributors but do not offer retirement benefits.

### 2.2 What happens today

Gig income is irregular and arrives without a payroll deduction. There is no employer pension, no match, and no automatic savings trigger. Workers who want to save must remember to move money after they are paid — and by then the money is usually budgeted elsewhere. Existing retirement products are tied to employers and banks, and savings records do not travel when a worker changes platform or country.

### 2.3 Consequences

- Workers reach later life with little or nothing set aside.
- Platforms have no credible long-term retention benefit to offer.
- Savings behavior depends on individual discipline and spreadsheets.
- Any record that does exist is fragmented across apps and institutions.

### 2.4 Evidence and assumptions

**Verified/observed:**

- Employer-sponsored retirement plans are not available to independent gig workers by default.
- The preview demonstrates the mechanics of payment-triggered saving and platform matching.
- Stellar provides low-fee payments, SEP-41 tokens, Soroban contracts, and oracles — the technical ingredients required.
- Global social-protection coverage gaps are tracked by the ILO World Social Protection Report 2024–26.

**Hypotheses to validate with users:**

- Workers will accept a 3–8% default contribution rate if it is split before they see the money.
- Platforms will fund a 2–3% match as a retention benefit if integration is lightweight.
- Workers value seeing their vault in local currency.
- A portable passbook increases trust versus a single-platform balance.

We do not claim interviews, user counts, or market demand that have not been collected. Validation is a post-hackathon priority.

---

## 3. Target users and personas

### Persona A — Worker: “Amara”, delivery rider, Madrid

- Paid per delivery through a platform.
- Wants to save for retirement but has no employer plan.
- Thinks in euros, not dollars.
- Needs the split to happen automatically and to be able to see every entry.

**Jobs to be done:** get paid, set aside a slice without thinking, understand the balance in local currency, access money in an emergency.

### Persona B — Platform operator: “Orbit Couriers”

- Pays a flexible workforce.
- Wants a benefit that improves retention without running a pension fund.
- Needs a simple console to pay workers, add a match, and see activity.

**Jobs to be done:** pay workers through a compliant rail, add a match, avoid custody and pension administration.

### Persona C — Future partner: wallet / anchor / payroll tool

- Wants to offer a portable savings primitive to its users.
- Needs clear contract interfaces and predictable rules.

---

## 4. Existing alternatives and limitations

| Alternative | What it does | Limitation |
| --- | --- | --- |
| Employer pension / payroll deduction | Automatic retirement saving through an employer | Not available to gig workers; tied to one employer; not portable |
| Fiat savings apps | Manual or round-up saving | Requires discipline; not triggered at payment time; no platform match; not portable |
| Crypto savings / vault apps | Manual deposits into a yield product | No payment-triggered split; often custodial; no platform match |
| Payroll providers | Pay contractors and employees | Usually tied to one employer; retirement features are employer-specific; not a portable passbook |
| Spreadsheets / manual transfers | Worker-managed | Easy to skip; error-prone; no on-chain record |

### Gap

No product combines all four:

1. Automatic contribution at the moment income arrives.
2. A portable vault owned by the worker, not the employer.
3. A lightweight platform match.
4. Transparent, on-chain rules and a readable passbook.

---

## 5. Proposed solution and value proposition

### Solution

- **PensionRouter** receives income and enforces the split at the source.
- **PensionVault** holds the worker’s balance, records contributions and matches, enforces the unlock date and emergency-withdrawal penalty.
- **Worker passbook** shows balance, local-currency value, rate, contributions, matches, ledger entries, and actions.
- **Platform console** lets a platform pay workers, add a match, and view activity.

### Value proposition

**For workers:** “Every payment sends a slice to your future — automatically. The passbook is yours, even if you change platforms.”

**For platforms:** “Offer a real retirement benefit without setting up a pension fund or a custodian.”

### Core differentiators

- Triggered by payment, not by a separate savings app.
- Portable across platforms.
- Platform match recorded as its own line.
- Local-currency view via Reflector (planned on testnet; demo rates in preview).
- Non-custodial vault with explicit unlock and emergency rules.
- Open rules and a readable passbook.

---

## 6. User journeys

### 6.1 Worker sets a rate and receives income

1. Worker opens `/worker` and sees the passbook.
2. Worker opens Settings, chooses a contribution rate (default 5%), saves.
3. A payment is sent through PensionRail (preview: **Simulate income**; production: PensionRouter).
4. The payment splits: pension slice to vault, remainder to wallet.
5. The ledger shows the income split with wallet and vault amounts.
6. The vault balance and local-currency value update.

### 6.2 Platform pays a worker and adds a match

1. Platform opens `/platform`, sees enrolled workers and cohort totals.
2. Platform clicks **Pay income** for a worker.
3. Modal previews the split at the worker’s rate and an optional 2% match.
4. Platform confirms. Two entries appear for the worker: income split and platform match.
5. Recent activity updates and totals recalculate.

### 6.3 Worker changes platform

1. Worker keeps the same vault and passbook.
2. The new platform routes pay to the worker’s PensionRouter (planned on-chain).
3. Contributions continue; history is preserved.

### 6.4 Normal withdrawal at unlock

1. Worker’s unlock date passes (preview demo shortcut: set unlock to 1 minute).
2. **Withdraw at unlock** becomes enabled.
3. Worker enters an amount up to the vault balance.
4. Preview shows no penalty; ledger records a withdrawal; balance decreases.

### 6.5 Emergency withdrawal before unlock

1. Worker opens **Emergency withdrawal**.
2. Modal previews 10% penalty and 90% net payout.
3. Worker confirms; ledger records an emergency withdrawal with penalty; balance decreases.

---

## 7. Functional requirements

| ID | Requirement | Priority | Status |
| --- | --- | --- | --- |
| FR-1 | Worker can view passbook balance, local value, rate, contributed, matched, and lock status | Must | Built (demo) |
| FR-2 | Worker can set contribution rate | Must | Built (demo) |
| FR-3 | Worker can simulate income and see split preview | Must | Built (demo) |
| FR-4 | Worker can view ledger with type filters and empty states | Must | Built (demo) |
| FR-5 | Worker can set unlock date (including demo 1-minute shortcut) | Must | Built (demo) |
| FR-6 | Worker can withdraw after unlock with balance validation | Must | Built (demo) |
| FR-7 | Worker can make emergency withdrawal with 10% penalty | Must | Built (demo) |
| FR-8 | Platform can view enrolled workers and cohort totals | Must | Built (demo) |
| FR-9 | Platform can pay income with optional 2% match | Must | Built (demo) |
| FR-10 | Platform can add a standalone match | Must | Built (demo) |
| FR-11 | Platform can view recent activity | Should | Built (demo) |
| FR-12 | Demo data persists in browser and can be reset | Should | Built |
| FR-13 | Landing page explains problem, solution, demo, architecture, FAQ | Must | Built |
| FR-14 | Documentation page accessible from landing at `/documentation` | Must | Built |
| FR-15 | Moving particle background on landing | Should | Built |
| FR-16 | Responsive layouts, loading/empty/error/success/disabled states | Must | Built |
| FR-17 | Soroban PensionRouter + PensionVault + test token deployed on testnet | Must | Built (testnet, 26 tests) |
| FR-18 | UI actions broadcast real Stellar transactions and show tx hashes | Must | Built (live mode) |
| FR-19 | Local-currency value from Reflector fiat oracle | Should | Built (live mode) |
| FR-20 | Passkey / smart-account onboarding | Could | Roadmap |
| FR-21 | Event indexer for full history | Could | Roadmap |
| FR-22 | Automated unit, contract, and e2e tests | Must | Built (26 contract + 18 unit + 4 e2e) |

---

## 8. Non-functional requirements

- **Honesty:** never claim simulated data is real; label preview/demo states clearly.
- **Performance:** fast static frontend; particle canvas capped and paused when hidden; bundle ~381 KB JS / ~59 KB CSS before gzip.
- **Accessibility:** semantic HTML, labelled controls, focus-visible styles, keyboard Escape closes modals, `prefers-reduced-motion` support.
- **Responsive:** intentional mobile layouts at 390px, tablet, desktop.
- **Security:** no secrets in client; no real funds in preview; non-custodial on-chain design; worker authorization on vault actions.
- **Maintainability:** strict TypeScript, pure helpers, small components, hand-written CSS tokens, clear docs.
- **Cost:** free local development; no paid services; testnet only for contract phase.
- **Portability:** frontend runs with `npm install && npm run dev`; no env vars for preview.

---

## 9. MVP scope

### In scope for v0.1 (done)

- Landing page and documentation.
- Worker passbook and platform console with demo data.
- Split, match, withdrawal, emergency penalty, lock, settings, persistence.
- Responsive design and preview honesty labels.

### In scope for v0.2 (next)

- Soroban contracts and tests.
- Stellar testnet deployment and real transaction wiring.
- Contract IDs and transaction hashes published.
- Reflector fiat oracle integration.
- README/AGENTS/setup updates.

### Out of scope

- Mainnet deployment, audits, regulatory licensing.
- Custodial accounts, fiat on/off-ramps, card issuance.
- Investment returns or yield promises.
- Cross-chain bridges (CCTP/LayerZero/Axelar) in the first release.
- Confidential balances / privacy tokens in the first release.
- Native mobile apps.

---

## 10. Success metrics

### Hackathon / preview

- `npm run build` passes; landing, docs, worker, platform render on desktop and mobile.
- Judges can complete the main demo flow in under 3 minutes.
- All demo data is clearly labelled; no false claims.
- Next phase: contracts deployed to testnet with contract IDs and tx hashes; contract tests pass.

### Post-hackathon validation

- % of demo users who set a rate above the default.
- % of workers who complete an income split and view their ledger.
- Platform match adoption.
- Retention of passbook use across a second payment cycle.
- Qualitative feedback from workers and platform operators.

---

## 11. Risks and assumptions

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Workers do not want money locked | Low adoption | Transparent unlock date; emergency withdrawal; rate adjustable |
| Platforms do not want to integrate | No distribution | Lightweight router; no custody; match is optional |
| Contract bugs | Loss of trust/funds | Small contracts, tests, testnet first, audit later |
| Oracle staleness/manipulation | Wrong local display | Staleness checks, multiple oracles later, display-only use |
| Regulatory treatment of retirement savings | Legal risk | Testnet preview; no investment promises; legal review before mainnet |
| Hackathon time constraint | Incomplete contracts | Frontend shipped first; contracts scoped to two small contracts + token |

---

## 12. Roadmap

1. **v0.2–v0.4 — done** — contracts + tests + testnet deploy + faucet (26 tests); frontend live mode wired; Reflector FX; 18 unit + 4 e2e tests. Next: event indexer, passkeys, DoraHacks submission.
2. **v0.3** — event indexer, passkey/smart accounts, platform onboarding.
3. **v0.4** — audit, mainnet readiness, optional yield with disclosure.

---

## 13. Hackathon fit

**Stellar Hacks: Full Orbit** judging: Working product 30 · Innovation 25 · Market fit 25 · Code quality 20.

- **Working product:** working frontend preview now; contracts/testnet next.
- **Innovation:** payment-triggered portable micro-pension + platform match + local-currency view + passbook.
- **Market fit:** gig workers and platforms with a specific, documented problem.
- **Code quality:** strict TypeScript, pure helpers, component structure, honest docs.

---

## 14. Open questions

- What default contribution rate is acceptable across markets?
- Should the emergency penalty be 10%, lower, or redirected to a community pool?
- Should platform matches vest immediately or over time?
- Which currencies should the first local-currency release support via Reflector?
- How should a worker prove income/identity without compromising privacy?
- What is the right custody/key model for workers who are new to crypto?

---

## Related documents

- [`README.md`](./README.md) — overview and quick start
- [`design.md`](./design.md) — visual and UX direction
- [`2.security.md`](./2.security.md) — security and threat model
- [`5.implementation.md`](./5.implementation.md) — implementation status and next plan
- [`6.testing.md`](./6.testing.md) — test matrix and demo script
- [`7.integration.md`](./7.integration.md) — Stellar and oracle integrations
- [`8.architecture.md`](./8.architecture.md) — architecture
