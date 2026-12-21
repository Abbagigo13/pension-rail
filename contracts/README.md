# PensionRail Contracts

Soroban contracts for PensionRail, deployed on Stellar testnet.

| Contract | Testnet ID |
| --- | --- |
| Test token (`prUSD`, 7 decimals) | `CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4` |
| PensionVault | `CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRQKMYC4UG2FCEKVSJSSZYNE5HS` |
| PensionRouter | `CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H` |
| Faucet (`claim` 100 prUSD / 24h) | `CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF` |

Full deployment metadata, identities, balances, and transaction hashes: [`deployments/testnet.json`](./deployments/testnet.json).

---

## Contracts

### `test_token` — PensionRail Test USD (`prUSD`)

Minimal SEP-41-style test token for the hackathon.

- `__constructor(admin)`
- `mint(to, amount)` — admin auth
- `transfer(from, to, amount)` — `from` auth
- `balance(id)`, `total_supply()`, `decimals() -> 7`, `name()`, `symbol() -> prUSD`

No fee-on-transfer, no rebase. Admin mint is for testnet seeding only.

### `pension_vault` — PensionVault

- `__constructor(token, admin)` — sets token and one-time admin.
- `set_router(router)` — admin auth; callable once. After this, admin has no fund-moving power.
- `set_rate(worker, rate_bps)` — worker auth; 100..=2000 bps (1%..20%).
- `set_unlock(worker, unlock_at)` — worker auth; must be in the future.
- `deposit_from_router(worker, amount, source)` — router auth only; increases balance + contributed.
- `match_funds(from, worker, amount, source)` — `from` auth; transfers token to vault; increases balance + matched.
- `withdraw(worker, amount)` — worker auth; requires `now >= unlock_at`; transfers token to worker.
- `emergency_withdraw(worker, amount)` — worker auth; 10% penalty retained in `penalty_pool`, 90% net transferred to worker.
- Reads: `balance(worker)`, `rate(worker)`, `unlock_at(worker)`, `contributed(worker)`, `matched(worker)`, `penalty_pool()`, `token()`, `router()`.

Default rate: 500 bps (5%). Checked arithmetic. TTL extended on persistent/instance writes.

### `pension_router` — PensionRouter

- `__constructor(token, vault)`
- `pay(payer, worker, amount, source)` — `payer` auth; reads worker rate from vault; splits; transfers wallet share to worker, contribution share to vault; calls `vault.deposit_from_router`; emits `income` event.
- `quote(worker, amount) -> (wallet, contribution)` — read-only split preview.
- Reads: `token()`, `vault()`.

If contribution rounds to zero (tiny payment), the router skips the vault deposit and sends the full amount to the worker.

### `faucet` — PensionFaucet

- `__constructor(token, admin, amount, cooldown)` — amount is per claim; cooldown in seconds.
- `claim(recipient)` — recipient auth; transfers `amount` of `prUSD` from the faucet to `recipient`; records `last_claim`; enforces cooldown.
- Reads: `token()`, `claim_amount()`, `cooldown()`, `last_claim(recipient)`.
- Deployed with `claim_amount = 100 prUSD` (1,000,000,000 units) and `cooldown = 86,400` seconds (24h).
- Funded with 5,000 prUSD; after one test claim the faucet holds 4,900 prUSD.

---

## Build and test

### Windows GNU linker note

On Windows without MSVC Build Tools, use the GNU toolchain and exclude all symbols for cdylib test linking:

```powershell
$env:RUSTFLAGS='-C link-arg=-Wl,--exclude-all-symbols'
cargo +stable-x86_64-pc-windows-gnu test
```

Result: **26 tests passed** (4 faucet, 7 router, 12 vault, 3 token), including unauthorized-caller checks.

### Build WASM

```powershell
$env:STELLAR_CLI_VERSION='30.1.0'
cargo +stable-x86_64-pc-windows-gnu build --target wasm32v1-none --release
```

Outputs:

- `target/wasm32v1-none/release/test_token.wasm`
- `target/wasm32v1-none/release/pension_vault.wasm`
- `target/wasm32v1-none/release/pension_router.wasm`
- `target/wasm32v1-none/release/pension_faucet.wasm`

(`STELLAR_CLI_VERSION` is required by soroban-sdk 30 build script; `stellar contract build` sets it automatically.)

---

## Deploy (reproducible outline)

Using identities `pensionrail-admin`, `pensionrail-platform`, `pensionrail-worker` on testnet:

```bash
stellar contract deploy --wasm target/wasm32v1-none/release/test_token.wasm \
  --source-account pensionrail-admin --network testnet --optimize=false \
  --alias pensionrail-token -- --admin <ADMIN_ADDRESS>

stellar contract deploy --wasm target/wasm32v1-none/release/pension_vault.wasm \
  --source-account pensionrail-admin --network testnet --optimize=false \
  --alias pensionrail-vault -- --token <TOKEN_ID> --admin <ADMIN_ADDRESS>

stellar contract deploy --wasm target/wasm32v1-none/release/pension_router.wasm \
  --source-account pensionrail-admin --network testnet --optimize=false \
  --alias pensionrail-router -- --token <TOKEN_ID> --vault <VAULT_ID>

stellar contract invoke --id pensionrail-vault --source-account pensionrail-admin --network testnet -- \
  set_router --router <ROUTER_ID>

stellar contract invoke --id pensionrail-token --source-account pensionrail-admin --network testnet -- \
  mint --to <PLATFORM_ADDRESS> --amount 100000000000

stellar contract invoke --id pensionrail-vault --source-account pensionrail-worker --network testnet -- \
  set_rate --worker <WORKER_ADDRESS> --rate_bps 500

stellar contract invoke --id pensionrail-vault --source-account pensionrail-worker --network testnet -- \
  set_unlock --worker <WORKER_ADDRESS> --unlock_at <UNIX_TIMESTAMP>

stellar contract invoke --id pensionrail-router --source-account pensionrail-platform --network testnet -- \
  pay --payer <PLATFORM_ADDRESS> --worker <WORKER_ADDRESS> --amount 1000000000 --source payout

stellar contract invoke --id pensionrail-vault --source-account pensionrail-platform --network testnet -- \
  match_funds --from <PLATFORM_ADDRESS> --worker <WORKER_ADDRESS> --amount 20000000 --source match

stellar contract invoke --id pensionrail-vault --source-account pensionrail-worker --network testnet -- \
  emergency_withdraw --worker <WORKER_ADDRESS> --amount 10000000

# Faucet (100 prUSD per claim, 24h cooldown)
stellar contract deploy --wasm target/wasm32v1-none/release/pension_faucet.wasm \
  --source-account pensionrail-admin --network testnet --optimize=false \
  --alias pensionrail-faucet -- --token <TOKEN_ID> --admin <ADMIN_ADDRESS> \
  --amount 1000000000 --cooldown 86400

stellar contract invoke --id pensionrail-token --source-account pensionrail-platform --network testnet -- \
  transfer --from <PLATFORM_ADDRESS> --to <FAUCET_ID> --amount 50000000000

stellar contract invoke --id pensionrail-faucet --source-account <RECIPIENT> --network testnet -- \
  claim --recipient <RECIPIENT>
```

Deployed testnet values and transaction hashes are in [`deployments/testnet.json`](./deployments/testnet.json).

---

## Notes / known limitations

- Contracts are **unaudited** and testnet-only.
- Events currently use `e.events().publish` (deprecated warning in SDK 30); migrate to `#[contractevent]` before production.
- Vault history is event-based; an indexer will be needed for complete UI history after wiring.
- `set_router` is a one-time admin call; after it, admin has no fund-moving power.
- The test token has admin mint; not suitable for mainnet.
- Amounts use 7 decimals on-chain; preview UI uses USD cents and will convert at the boundary.
