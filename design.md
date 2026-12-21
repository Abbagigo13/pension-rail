# Design Direction — PensionRail

**Identity:** “Modern Passbook” — an editorial, warm, trustworthy savings product  
**Version:** v0.1 preview  
**Audience:** gig workers, freelancers, platforms/DAOs, hackathon judges

---

## 1. Why this direction

PensionRail is about a simple, human promise: a slice of today’s pay becomes tomorrow’s security. The interface should feel like a savings passbook you can trust — not a crypto trading terminal, not a generic SaaS dashboard.

We chose a **warm paper + ink + burnt orange** palette, a **serif display** face, **mono ledger numbers**, and physical motifs (passbook stitching, stamps, receipts, dashed rules) to make retirement saving feel tangible and calm. The design is deliberately editorial: large type, asymmetric layouts, clear sections, and a small number of meaningful interactions.

**Not:** purple/blue gradients, glassmorphism, neon glow, generic 3-column feature cards, stock illustrations, confetti, fake charts, or “revolutionizing finance” copy.

---

## 2. Audience and tone

| Audience | What they need | Design response |
| --- | --- | --- |
| Gig workers / freelancers | Clarity, trust, low cognitive load, local-currency context | Plain-language copy, passbook summary, big balance, local value, clear lock status, mobile-first |
| Platforms / DAOs | A lightweight benefit that is easy to operate | Compact console, worker list, pay + match flows, activity feed |
| Judges / reviewers | Understand problem + solution in under 60 seconds | Editorial hero, concrete $100 example, interactive split, honest status labels, docs link |
| Developers / agents | Clear architecture and run steps | `/documentation`, README, numbered docs, mono code blocks |

**Voice:** specific, calm, honest, human. Short sentences. Concrete numbers. No hype.

Examples:

- Good: “A pension that follows your pay.”
- Good: “The split happens before you can spend it.”
- Good: “Preview build · demo data · no real funds.”
- Avoid: “Revolutionizing retirement with AI and blockchain.”

---

## 3. Visual identity

### 3.1 Color system

Tokens live in `src/styles/base.css` under `:root`.

| Token | Hex | Role |
| --- | --- | --- |
| `--paper` | `#f3eee4` | Page background — warm paper |
| `--paper-2` | `#e9e1d2` | Tinted section background |
| `--surface` | `#fffcf6` | Cards, passbook, receipts, modals |
| `--surface-2` | `#f8f3e9` | Inset panels, subtle fills |
| `--ink` | `#14211b` | Primary text, dark sections, primary buttons |
| `--ink-soft` | `#4d5a52` | Body copy, secondary text |
| `--muted` | `#7b7568` | Labels, metadata, captions |
| `--line` | `#d6ccba` | Borders, dividers |
| `--line-strong` | `#bfb39d` | Stronger borders, dashed rules |
| `--accent` | `#e4572e` | Burnt orange — emphasis, pension slice, stamps, CTA band |
| `--accent-deep` | `#c8431c` | Accent text on light backgrounds |
| `--accent-soft` | `#f7d9cc` | Accent backgrounds (avatars, icon tiles) |
| `--green` | `#1d6a55` | Wallet slice, success, non-custodial cues |
| `--green-deep` | `#14503f` | Green text, hover |
| `--green-soft` | `#ddebe3` | Success backgrounds, status pills |
| `--gold` | `#e7b84b` | Platform match, dark-section accent |
| `--gold-ink` | `#8a5a00` | Gold text on light backgrounds |
| `--danger` | `#b23a2a` | Errors, emergency withdrawal |

Color meaning is consistent:

- **Green = wallet / income / success.**
- **Orange = pension contribution / primary emphasis / stamps.**
- **Gold = platform match.**
- **Ink = structure / dark contrast.**
- **Red = error / emergency penalty.**

### 3.2 Typography

Loaded from Google Fonts in `index.html`:

| Family | Role | Usage |
| --- | --- | --- |
| **Fraunces** (serif, italic accents) | Display | H1/H2/H3, balance amounts, passbook names, editorial emphasis |
| **Manrope** | Body/UI | Paragraphs, buttons, forms, navigation, labels |
| **DM Mono** | Data/labels | Amounts, rates, dates, stamps, eyebrow labels, tx/demo IDs, code |

Hierarchy:

- Hero H1: `clamp(46px, 7vw, 92px)`, line-height 0.93, letter-spacing −0.045em.
- Section display: `clamp(34px, 4.2vw, 54px)`, line-height 1.02.
- Passbook balance: `clamp(38px, 4.2vw, 52px)`.
- Body: 13.5–15.5px, line-height 1.6–1.7.
- Eyebrow/labels: 9–11px mono, uppercase, letter-spacing 0.08–0.14em.
- Italic `em` in display type uses accent color (or gold on dark) for one emphasized phrase per heading.

### 3.3 Spacing, radius, borders, shadows

- Container max width: `1180px`; horizontal gutters `20px` desktop, `16px` mobile.
- Section padding: `clamp(64px, 8vw, 110px)` vertical.
- Card padding: 16–26px; panels 18–22px; passbook 26px (36px left with binding line).
- Radii: pills 999px; inputs/buttons 10–14px; cards 16–22px; large bands 24px.
- Borders: 1px solid `--line` or `--line-strong`; dashed rules for ledger separations.
- Shadow: one soft, low-opacity card shadow (`--shadow-card`); passbook has a deeper but soft shadow. No glow.
- Paper grain: fixed SVG noise overlay on `body::before`, low opacity, multiply blend.

### 3.4 Texture and motifs

- **Passbook:** left dashed binding line, header “PENSIONRAIL PASSBOOK / NO. 0042”, holder name, balance, split bar, mini-ledger, footer stats.
- **Stamps:** rotated bordered mono labels (`AUTO-SPLIT`, `LOCKED`, `UNLOCKED`, `DEMO`, `INCOME SPLIT`, `PLATFORM MATCH`, etc.).
- **Receipts:** landing split calculator styled as a payment receipt with dashed separators and a total row.
- **Ledger lines:** dashed row separators, mono dates, type marks (green income, gold match, ink withdrawal, red emergency).
- **Ticker:** dark ink marquee strip with mono uppercase phrases and orange em-dashes.
- **Orbits:** faint dashed circles behind the hero passbook (decorative; hidden on mobile).
- **Particles:** subtle drifting dots + connecting lines behind landing content; dark dots on paper, light dots visible through dark sections; paused when hidden; reduced-motion static.

### 3.5 Icons and imagery

- **Icons:** `lucide-react`, consistent line style, 14–20px, used functionally (wallet, route, lock, building, globe, shield, code, history, trend, alert, plus, settings).
- **Imagery:** no stock photos or 3D blobs. The product itself (passbook, receipt, ledger, diagram) is the visual.
- **Avatars:** initials in soft accent circles.

---

## 4. Layout architecture

### 4.1 Landing page (`/`)

1. **Sticky nav** — logo, section links, Documentation link, Platform console ghost, Open passbook primary; mobile menu.
2. **Hero** — asymmetric two-column: editorial headline + lede + CTAs + trust row on the left; tilted passbook card with sample data on the right; faint orbit circles; particle background behind.
3. **Ticker** — dark marquee strip.
4. **01 / The problem** — two-column editorial: heading + copy left; numbered problem list right.
5. **02 / The product** — dark ink section: copy + checklist left; interactive receipt calculator right.
6. **03 / How it works** — 4-column numbered steps with icons and top rule.
7. **04 / What you get** — bento feature grid (large dark auto-split card with flowline; wide non-custodial card; open rules; others).
8. **05 / Who it’s for** — 4-column use cases + dark platform banner with CTA.
9. **06 / Under the hood** — copy + stack chips + docs CTA left; architecture diagram card right.
10. **07 / Questions** — two-column FAQ with `<details>`.
11. **CTA band** — burnt orange full-width band with serif headline and actions.
12. **Footer** — dark ink; brand, tagline, status note, link columns, bottom meta.

### 4.2 Worker passbook (`/worker`)

- App header: logo, context label, nav, Demo preview pill, account chip.
- Demo banner.
- Intro: eyebrow, serif heading, lede, primary **Simulate income**, ghost **Settings**.
- Two-column summary: passbook dashboard card (balance, local value, lock box, stats, stamp) + side column (4 stat cards, vault actions card).
- Two-column below: ledger panel with filters and rows + projection panel.
- Modals: income, settings, withdraw/emergency.
- Toasts bottom-right.

### 4.3 Platform console (`/platform`)

- App header + demo banner + intro with **Pay a worker** / **Reset demo data**.
- 4-up stat row.
- Two-column: enrolled workers panel (rows with identity, vault, rate, actions) + recent activity panel.
- Modals: pay income, add match.
- Toasts.

### 4.4 Documentation (`/documentation`)

- App header (Documentation active) + breadcrumb + hero + meta + actions.
- Two-column: sticky TOC (with preview status card) + content.
- Sections: overview, how it works, features, architecture, getting started, security, roadmap, FAQ.
- Tables, callouts, status pills, steps, code blocks, feature cards.
- Mobile: TOC becomes horizontal scrollable row; cards/tables collapse.

---

## 5. Component inventory

| Component | File | Notes |
| --- | --- | --- |
| Logo | `components/Logo.tsx` | Ink rounded square with P/rail mark + orange dot; inverted variant for footer |
| SiteNav | `components/SiteNav.tsx` | Sticky; mobile menu; Documentation link |
| DashboardHeader | `components/DashboardHeader.tsx` | Active context worker/platform/docs; nav; demo pill; account chip or docs pill |
| Footer | `components/Footer.tsx` | Dark; brand, tagline, product/ecosystem links, bottom meta |
| PassbookCard | `components/PassbookCard.tsx` | Landing sample passbook |
| SplitDemo | `components/SplitDemo.tsx` | Interactive calculator + receipt |
| ParticleField | `components/ParticleField.tsx` | Canvas particles |
| Modal | `components/Modal.tsx` | Backdrop, Escape, aria-modal, sticky footer |
| Reveal | `components/Reveal.tsx` | IntersectionObserver reveal |
| Toast | `components/Toast.tsx` | Provider + hook; success/error/info |
| Buttons | CSS `.btn` | primary, ghost, paper, ink, outline-light, danger, danger-ghost; sm/lg/block |
| Pills/stamps | CSS `.pill`, `.stamp`, `.status` | Status, demo, type stamps |
| Cards/panels | CSS `.card`/`.panel`/`.stat-card`/`.feature-card`/`.doc-card` | Surface + line + radius |
| Forms | CSS `.field`, `.select`, `.quick-chip`, `.toggle-row`, `.split-preview` | Labels, hints, errors, disabled, preview |
| Tables | CSS `.doc-table` | Docs only; horizontal scroll wrapper |
| Ledger rows | CSS `.ledger-row` | Date/time, stamp, label, meta, amounts |
| Worker rows | CSS `.worker-row` | Identity, vault, rate, actions |
| Activity rows | CSS `.activity-row` | Type mark, worker, note, amount, time |

---

## 6. Interaction and motion

- **Scroll reveal:** sections/cards fade + rise 18px once via IntersectionObserver; staggered by 60–90ms; disabled for reduced motion.
- **Ticker:** infinite marquee of product phrases; duplicates content for seamless loop; disabled for reduced motion.
- **Particles:** slow drift + faint lines; pauses on tab hidden; static frame for reduced motion; no pointer hijacking.
- **Passbook hover:** hero passbook straightens and lifts slightly.
- **Buttons:** subtle −1px lift on hover; active returns; disabled dims and stops lift.
- **Sliders:** native range styled with ink thumb + surface ring; outputs update live.
- **Modals:** fade backdrop + rise/scale panel; Escape/backdrop close; body scroll lock.
- **Toasts:** bottom-right stack; auto-dismiss ~3.8s; success/error/info colors.
- **Timers:** unlock countdown updates every second; normal withdraw enables when `now >= unlockAt`.
- **Docs TOC:** IntersectionObserver active section; clicking sets active immediately.

All motion is purposeful: it communicates state, hierarchy, or product function. No confetti, parallax overload, or decorative looping that distracts from the passbook.

---

## 7. States and feedback

| State | Where | Treatment |
| --- | --- | --- |
| Loading | Not needed in preview (no network calls); add skeletons with contract wiring | Planned |
| Empty | Ledger filter with no entries; platform activity empty; missing worker fallback | Dashed border box, icon, short message, reset/next action |
| Error | Invalid amount, over-balance, locked withdrawal, store errors | Inline `.field-error` with `role="alert"`; toast for action failure |
| Success | Income, match, settings saved, withdrawal, reset | Toast with check icon; ledger/stats update |
| Disabled | Withdraw at unlock when locked/no balance; form submit while invalid | Dimmed + cursor not-allowed; title explains unlock date |
| Pending | Not yet (no network); add disabled/spinner states when wiring | Planned |
| Confirmation | Withdraw/emergency modals show preview before submit | Preview panel with net/penalty |

---

## 8. Mobile experience

- Designed intentionally, not squeezed:
  - Nav collapses to logo + primary CTA + menu button; mobile menu is a full-width panel with stacked links.
  - Hero becomes single column; CTAs stack full-width; passbook un-rotates; orbit decoration hidden.
  - Landing steps/use-cases/features collapse to one column; flowline stacks with rotated arrow.
  - Dashboards: header wraps; nav becomes horizontally scrollable; passbook/stat grids stack or 2-up; ledger rows stack date → main → amounts; worker rows stack identity → vault/rate → actions.
  - Docs: TOC becomes horizontal scrollable row; hero actions stack; tables scroll horizontally inside wrapper.
  - Modals align to bottom on small screens, scrollable body, sticky footer.
  - Touch targets ≥ 36–44px; buttons full-width where appropriate.
- Verified with headless Chrome iframe captures at 390px width (Chrome on Windows enforces a 504px minimum window, so a 390px iframe wrapper was used for true mobile CSS breakpoints).

---

## 9. Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section`, `aside`, `footer`, `article`.
- Headings hierarchical; `aria-label` on sections/nav where useful.
- Form inputs have visible `<label>` or `htmlFor`; outputs linked with `htmlFor`.
- Icon-only buttons have `aria-label` (menu toggle, modal close).
- Modals use `role="dialog"`, `aria-modal="true"`, `aria-labelledby`; Escape and backdrop close.
- Filters use `aria-pressed`; toasts use `aria-live="polite"`.
- Focus-visible outline (2px accent, 2px offset) on links/buttons/inputs/summary.
- Color is not the only signal: type marks + stamps + text labels accompany color.
- Reduced motion: particles static, reveals visible, ticker paused, transitions removed.
- Contrast: ink/paper, ink-soft/paper, paper/ink, paper/accent are strong; gold on paper is reserved for larger/mono labels with `gold-ink` for small text.
- Known gap: modal focus trap not implemented yet; add in accessibility pass.

---

## 10. Content and copy guidelines

- Lead with the human outcome, then the mechanism.
- Use concrete examples: “$100 at 5% → $95 wallet, $5 vault; 2% match adds $2.”
- Always distinguish **demo** vs **live**: “Preview build · demo data · no real funds”, “Demo FX”, “Demo entry · local preview”.
- Never promise investment returns; the projection counts contributions + match only and says so.
- Explain the emergency penalty plainly (90% net, 10% retained).
- Use “worker” and “platform” consistently; avoid jargon like “yield”, “APY”, “revolutionary”.
- Questions in FAQ should sound like real concerns (locked forever? switch platforms? cost? is this live? why Stellar? financial advice?).

---

## 11. Do / Don’t

**Do**

- Keep the paper/ink/orange system, serif display + mono data pairing.
- Use the passbook/receipt/ledger/stamp motifs meaningfully.
- Keep layouts editorial and spacious; let the product visual carry the hero.
- Label demo/simulated data clearly and consistently.
- Design empty/error/disabled/success states for every flow.
- Test at 390px and 1440px; respect reduced motion.

**Don’t**

- Don’t introduce purple/blue gradients, glassmorphism, neon, or generic SaaS templates.
- Don’t add decorative charts with meaningless data.
- Don’t use emoji as icons or filler.
- Don’t hide limitations or use “live/audited” language prematurely.
- Don’t add heavy animation libraries for effects CSS/Canvas can do.
- Don’t break the token system with one-off colors or fonts.

---

## 12. Design-to-code map

| Design area | Implementation |
| --- | --- |
| Tokens/reset/typography/buttons/pills/stamps/logo/reveal/passbook | `src/styles/base.css` |
| Landing nav/hero/ticker/sections/receipt/steps/features/use cases/arch/FAQ/CTA/footer/particles | `src/styles/landing.css` |
| App header/dashboards/panels/ledger/platform/modals/forms/toasts/responsive | `src/styles/dashboard.css` |
| Documentation layout/TOC/tables/status/cards/steps/code | `src/styles/docs.css` |
| Fonts | `index.html` Google Fonts link |
| Particles | `src/components/ParticleField.tsx` |
| Reveal motion | `src/components/Reveal.tsx` |

---

## 13. Future design work

- Focus trap and full keyboard audit for modals.
- Skeleton/loading states for real RPC calls.
- Wallet connect modal and transaction pending/confirmed states.
- Reflector FX source + last-updated treatment.
- Passkey/smart-account onboarding screens.
- Optional screenshots gallery in docs after testnet wiring.
- Mainnet-ready trust disclosures and audit links.

---

## Related docs

- [`README.md`](./README.md)
- [`1prd.md`](./1prd.md)
- [`2.security.md`](./2.security.md)
- [`3.agents.md`](./3.agents.md)
- [`8.architecture.md`](./8.architecture.md)
