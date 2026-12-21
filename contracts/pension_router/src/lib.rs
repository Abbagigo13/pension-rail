#![no_std]

use soroban_sdk::{
    contract, contractclient, contracterror, contractimpl, contracttype, panic_with_error,
    symbol_short, Address, Env, Symbol,
};

const BPS_DENOMINATOR: i128 = 10_000;

#[contractclient(name = "TokenClient")]
pub trait Token {
    fn transfer(from: Address, to: Address, amount: i128);
}

#[contractclient(name = "VaultClient")]
pub trait Vault {
    fn rate(worker: Address) -> u32;
    fn deposit_from_router(worker: Address, amount: i128, source: Symbol);
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Token,
    Vault,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum RouterError {
    InvalidAmount = 1,
    Overflow = 2,
    NotInitialized = 3,
}

#[contract]
pub struct PensionRouter;

#[contractimpl]
impl PensionRouter {
    pub fn __constructor(e: Env, token: Address, vault: Address) {
        e.storage().instance().set(&DataKey::Token, &token);
        e.storage().instance().set(&DataKey::Vault, &vault);
        e.storage().instance().extend_ttl(100, 5_000);
    }

    pub fn pay(e: Env, payer: Address, worker: Address, amount: i128, source: Symbol) {
        payer.require_auth();
        if amount <= 0 {
            panic_with_error!(&e, RouterError::InvalidAmount);
        }

        let token: Address = e
            .storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, RouterError::NotInitialized));
        let vault: Address = e
            .storage()
            .instance()
            .get(&DataKey::Vault)
            .unwrap_or_else(|| panic_with_error!(&e, RouterError::NotInitialized));

        let rate_bps = VaultClient::new(&e, &vault).rate(&worker);
        let contribution = mul_div(&e, amount, rate_bps as i128, BPS_DENOMINATOR);
        let wallet = checked_sub(&e, amount, contribution);

        let token_client = TokenClient::new(&e, &token);
        if wallet > 0 {
            token_client.transfer(&payer, &worker, &wallet);
        }
        if contribution > 0 {
            token_client.transfer(&payer, &vault, &contribution);
            VaultClient::new(&e, &vault).deposit_from_router(&worker, &contribution, &source);
        }

        e.events().publish(
            (symbol_short!("income"), worker),
            (payer, amount, contribution, wallet, source),
        );
    }

    pub fn quote(e: Env, worker: Address, amount: i128) -> (i128, i128) {
        if amount <= 0 {
            return (0, 0);
        }
        let vault: Address = e
            .storage()
            .instance()
            .get(&DataKey::Vault)
            .unwrap_or_else(|| panic_with_error!(&e, RouterError::NotInitialized));
        let rate_bps = VaultClient::new(&e, &vault).rate(&worker);
        let contribution = mul_div(&e, amount, rate_bps as i128, BPS_DENOMINATOR);
        let wallet = checked_sub(&e, amount, contribution);
        (wallet, contribution)
    }

    pub fn token(e: Env) -> Address {
        e.storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, RouterError::NotInitialized))
    }

    pub fn vault(e: Env) -> Address {
        e.storage()
            .instance()
            .get(&DataKey::Vault)
            .unwrap_or_else(|| panic_with_error!(&e, RouterError::NotInitialized))
    }
}

fn checked_sub(e: &Env, a: i128, b: i128) -> i128 {
    a.checked_sub(b)
        .unwrap_or_else(|| panic_with_error!(e, RouterError::Overflow))
}

fn mul_div(e: &Env, a: i128, b: i128, c: i128) -> i128 {
    a.checked_mul(b)
        .and_then(|value| value.checked_div(c))
        .unwrap_or_else(|| panic_with_error!(e, RouterError::Overflow))
}

#[cfg(test)]
mod tests {
    use super::*;
    use pension_vault::{PensionVault, PensionVaultClient};
    use soroban_sdk::testutils::{Address as _, Ledger};
    use soroban_sdk::Env;
    use test_token::{TestToken, TestTokenClient};

    struct Setup {
        env: Env,
        router: PensionRouterClient<'static>,
        vault: PensionVaultClient<'static>,
        token: TestTokenClient<'static>,
        payer: Address,
        worker: Address,
        vault_id: Address,
    }

    fn setup() -> Setup {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().with_mut(|ledger| {
            ledger.timestamp = 1_000;
        });

        let admin = Address::generate(&env);
        let payer = Address::generate(&env);
        let worker = Address::generate(&env);

        let token_id = env.register(TestToken, (admin.clone(),));
        let token = TestTokenClient::new(&env, &token_id);
        token.mint(&payer, &100_000);

        let vault_id = env.register(PensionVault, (token_id.clone(), admin.clone()));
        let vault = PensionVaultClient::new(&env, &vault_id);

        let router_id = env.register(PensionRouter, (token_id.clone(), vault_id.clone()));
        let router = PensionRouterClient::new(&env, &router_id);
        vault.set_router(&router_id);

        Setup {
            env,
            router,
            vault,
            token,
            payer,
            worker,
            vault_id,
        }
    }

    #[test]
    fn pay_splits_at_five_percent() {
        let s = setup();
        let source = Symbol::new(&s.env, "payout");
        s.router.pay(&s.payer, &s.worker, &10_000, &source);

        assert_eq!(s.token.balance(&s.payer), 90_000);
        assert_eq!(s.token.balance(&s.worker), 9_500);
        assert_eq!(s.token.balance(&s.vault_id), 500);
        assert_eq!(s.vault.balance(&s.worker), 500);
        assert_eq!(s.vault.contributed(&s.worker), 500);
        assert_eq!(s.vault.matched(&s.worker), 0);
    }

    #[test]
    fn pay_uses_worker_rate() {
        let s = setup();
        s.vault.set_rate(&s.worker, &1_000);
        let source = Symbol::new(&s.env, "payout");
        s.router.pay(&s.payer, &s.worker, &10_000, &source);

        assert_eq!(s.token.balance(&s.worker), 9_000);
        assert_eq!(s.token.balance(&s.vault_id), 1_000);
        assert_eq!(s.vault.balance(&s.worker), 1_000);
    }

    #[test]
    fn quote_matches_split() {
        let s = setup();
        let (wallet, contribution) = s.router.quote(&s.worker, &10_000);
        assert_eq!(wallet, 9_500);
        assert_eq!(contribution, 500);
        assert_eq!(s.router.quote(&s.worker, &0), (0, 0));
    }

    #[test]
    fn small_payment_with_zero_contribution_skips_vault() {
        let s = setup();
        let source = Symbol::new(&s.env, "payout");
        s.router.pay(&s.payer, &s.worker, &1, &source);

        assert_eq!(s.token.balance(&s.worker), 1);
        assert_eq!(s.token.balance(&s.vault_id), 0);
        assert_eq!(s.vault.balance(&s.worker), 0);
    }

    #[test]
    fn rejects_invalid_amount() {
        let s = setup();
        let source = Symbol::new(&s.env, "payout");
        assert!(s.router.try_pay(&s.payer, &s.worker, &0, &source).is_err());
        assert!(s.router.try_pay(&s.payer, &s.worker, &-5, &source).is_err());
        assert_eq!(s.token.balance(&s.payer), 100_000);
    }

    #[test]
    fn conservation_holds_across_multiple_payments() {
        let s = setup();
        let source = Symbol::new(&s.env, "payout");
        s.router.pay(&s.payer, &s.worker, &3_333, &source);
        s.router.pay(&s.payer, &s.worker, &7_777, &source);

        let worker_total = s.token.balance(&s.worker) + s.token.balance(&s.vault_id);
        assert_eq!(worker_total, 3_333 + 7_777);
        assert_eq!(s.token.balance(&s.payer), 100_000 - 3_333 - 7_777);
    }

    #[test]
    fn unauthorized_pay_fails() {
        let env = Env::default();
        let admin = Address::generate(&env);
        let payer = Address::generate(&env);
        let worker = Address::generate(&env);
        let token_id = env.register(TestToken, (admin.clone(),));
        let vault_id = env.register(PensionVault, (token_id.clone(), admin));
        let router_id = env.register(PensionRouter, (token_id, vault_id));
        let router = PensionRouterClient::new(&env, &router_id);
        let source = Symbol::new(&env, "payout");

        let result = router.try_pay(&payer, &worker, &100, &source);
        assert!(result.is_err());
    }
}
