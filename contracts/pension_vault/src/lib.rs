#![no_std]

use soroban_sdk::{
    contract, contractclient, contracterror, contractimpl, contracttype, panic_with_error,
    symbol_short, Address, Env, Symbol,
};

const DEFAULT_RATE_BPS: u32 = 500;
const MIN_RATE_BPS: u32 = 100;
const MAX_RATE_BPS: u32 = 2_000;
const BPS_DENOMINATOR: i128 = 10_000;
const EMERGENCY_PENALTY_BPS: i128 = 1_000;

#[contractclient(name = "TokenClient")]
pub trait Token {
    fn transfer(from: Address, to: Address, amount: i128);
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Token,
    Admin,
    Router,
    Rate(Address),
    UnlockAt(Address),
    Balance(Address),
    Contributed(Address),
    Matched(Address),
    PenaltyPool,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum VaultError {
    InvalidAmount = 1,
    InsufficientBalance = 2,
    VaultLocked = 3,
    InvalidRate = 4,
    InvalidUnlock = 5,
    Overflow = 6,
    NotInitialized = 7,
    RouterAlreadySet = 8,
}

#[contract]
pub struct PensionVault;

#[contractimpl]
impl PensionVault {
    pub fn __constructor(e: Env, token: Address, admin: Address) {
        e.storage().instance().set(&DataKey::Token, &token);
        e.storage().instance().set(&DataKey::Admin, &admin);
        e.storage().instance().set(&DataKey::PenaltyPool, &0i128);
        e.storage().instance().extend_ttl(100, 5_000);
    }

    pub fn set_router(e: Env, router: Address) {
        let admin: Address = e
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized));
        admin.require_auth();
        if e.storage().instance().has(&DataKey::Router) {
            panic_with_error!(&e, VaultError::RouterAlreadySet);
        }
        e.storage().instance().set(&DataKey::Router, &router);
        e.storage().instance().extend_ttl(100, 5_000);
        e.events()
            .publish((symbol_short!("router"),), router);
    }

    pub fn set_rate(e: Env, worker: Address, rate_bps: u32) {
        worker.require_auth();
        if !(MIN_RATE_BPS..=MAX_RATE_BPS).contains(&rate_bps) {
            panic_with_error!(&e, VaultError::InvalidRate);
        }
        let old = Self::rate(e.clone(), worker.clone());
        let key = DataKey::Rate(worker.clone());
        e.storage().persistent().set(&key, &rate_bps);
        e.storage().persistent().extend_ttl(&key, 100, 5_000);
        e.events()
            .publish((symbol_short!("rate"), worker), (old, rate_bps));
    }

    pub fn set_unlock(e: Env, worker: Address, unlock_at: u64) {
        worker.require_auth();
        let now = e.ledger().timestamp();
        if unlock_at <= now {
            panic_with_error!(&e, VaultError::InvalidUnlock);
        }
        let old = Self::unlock_at(e.clone(), worker.clone());
        let key = DataKey::UnlockAt(worker.clone());
        e.storage().persistent().set(&key, &unlock_at);
        e.storage().persistent().extend_ttl(&key, 100, 5_000);
        e.events()
            .publish((symbol_short!("unlock"), worker), (old, unlock_at));
    }

    pub fn deposit_from_router(e: Env, worker: Address, amount: i128, source: Symbol) {
        let router: Address = e
            .storage()
            .instance()
            .get(&DataKey::Router)
            .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized));
        router.require_auth();

        if amount <= 0 {
            panic_with_error!(&e, VaultError::InvalidAmount);
        }

        let balance = checked_add(&e, Self::balance(e.clone(), worker.clone()), amount);
        let contributed = checked_add(&e, Self::contributed(e.clone(), worker.clone()), amount);
        let balance_key = DataKey::Balance(worker.clone());
        let contributed_key = DataKey::Contributed(worker.clone());
        e.storage().persistent().set(&balance_key, &balance);
        e.storage().persistent().extend_ttl(&balance_key, 100, 5_000);
        e.storage().persistent().set(&contributed_key, &contributed);
        e.storage()
            .persistent()
            .extend_ttl(&contributed_key, 100, 5_000);

        e.events()
            .publish((symbol_short!("income"), worker), (amount, source));
    }

    pub fn match_funds(e: Env, from: Address, worker: Address, amount: i128, source: Symbol) {
        from.require_auth();
        if amount <= 0 {
            panic_with_error!(&e, VaultError::InvalidAmount);
        }

        let token: Address = e
            .storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized));
        TokenClient::new(&e, &token).transfer(&from, &e.current_contract_address(), &amount);

        let balance = checked_add(&e, Self::balance(e.clone(), worker.clone()), amount);
        let matched = checked_add(&e, Self::matched(e.clone(), worker.clone()), amount);
        let balance_key = DataKey::Balance(worker.clone());
        let matched_key = DataKey::Matched(worker.clone());
        e.storage().persistent().set(&balance_key, &balance);
        e.storage().persistent().extend_ttl(&balance_key, 100, 5_000);
        e.storage().persistent().set(&matched_key, &matched);
        e.storage().persistent().extend_ttl(&matched_key, 100, 5_000);

        e.events()
            .publish((symbol_short!("match"), worker), (from, amount, source));
    }

    pub fn withdraw(e: Env, worker: Address, amount: i128) {
        worker.require_auth();
        let balance = Self::balance(e.clone(), worker.clone());
        if amount <= 0 {
            panic_with_error!(&e, VaultError::InvalidAmount);
        }
        if balance < amount {
            panic_with_error!(&e, VaultError::InsufficientBalance);
        }

        let unlock_at = Self::unlock_at(e.clone(), worker.clone());
        let now = e.ledger().timestamp();
        if unlock_at == 0 || now < unlock_at {
            panic_with_error!(&e, VaultError::VaultLocked);
        }

        let token: Address = e
            .storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized));
        TokenClient::new(&e, &token).transfer(
            &e.current_contract_address(),
            &worker,
            &amount,
        );

        let next_balance = checked_sub(&e, balance, amount);
        let key = DataKey::Balance(worker.clone());
        e.storage().persistent().set(&key, &next_balance);
        e.storage().persistent().extend_ttl(&key, 100, 5_000);

        e.events()
            .publish((symbol_short!("withdraw"), worker), amount);
    }

    pub fn emergency_withdraw(e: Env, worker: Address, amount: i128) {
        worker.require_auth();
        let balance = Self::balance(e.clone(), worker.clone());
        if amount <= 0 {
            panic_with_error!(&e, VaultError::InvalidAmount);
        }
        if balance < amount {
            panic_with_error!(&e, VaultError::InsufficientBalance);
        }

        let penalty = mul_div(&e, amount, EMERGENCY_PENALTY_BPS, BPS_DENOMINATOR);
        let net = checked_sub(&e, amount, penalty);

        if net > 0 {
            let token: Address = e
                .storage()
                .instance()
                .get(&DataKey::Token)
                .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized));
            TokenClient::new(&e, &token).transfer(
                &e.current_contract_address(),
                &worker,
                &net,
            );
        }

        let next_balance = checked_sub(&e, balance, amount);
        let balance_key = DataKey::Balance(worker.clone());
        e.storage().persistent().set(&balance_key, &next_balance);
        e.storage()
            .persistent()
            .extend_ttl(&balance_key, 100, 5_000);

        let pool = checked_add(&e, Self::penalty_pool(e.clone()), penalty);
        e.storage().instance().set(&DataKey::PenaltyPool, &pool);
        e.storage().instance().extend_ttl(100, 5_000);

        e.events().publish(
            (symbol_short!("emerg"), worker),
            (amount, penalty, net),
        );
    }

    pub fn rate(e: Env, worker: Address) -> u32 {
        e.storage()
            .persistent()
            .get(&DataKey::Rate(worker))
            .unwrap_or(DEFAULT_RATE_BPS)
    }

    pub fn unlock_at(e: Env, worker: Address) -> u64 {
        e.storage()
            .persistent()
            .get(&DataKey::UnlockAt(worker))
            .unwrap_or(0)
    }

    pub fn balance(e: Env, worker: Address) -> i128 {
        e.storage()
            .persistent()
            .get(&DataKey::Balance(worker))
            .unwrap_or(0)
    }

    pub fn contributed(e: Env, worker: Address) -> i128 {
        e.storage()
            .persistent()
            .get(&DataKey::Contributed(worker))
            .unwrap_or(0)
    }

    pub fn matched(e: Env, worker: Address) -> i128 {
        e.storage()
            .persistent()
            .get(&DataKey::Matched(worker))
            .unwrap_or(0)
    }

    pub fn penalty_pool(e: Env) -> i128 {
        e.storage()
            .instance()
            .get(&DataKey::PenaltyPool)
            .unwrap_or(0)
    }

    pub fn token(e: Env) -> Address {
        e.storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized))
    }

    pub fn router(e: Env) -> Address {
        e.storage()
            .instance()
            .get(&DataKey::Router)
            .unwrap_or_else(|| panic_with_error!(&e, VaultError::NotInitialized))
    }
}

fn checked_add(e: &Env, a: i128, b: i128) -> i128 {
    a.checked_add(b)
        .unwrap_or_else(|| panic_with_error!(e, VaultError::Overflow))
}

fn checked_sub(e: &Env, a: i128, b: i128) -> i128 {
    a.checked_sub(b)
        .unwrap_or_else(|| panic_with_error!(e, VaultError::Overflow))
}

fn mul_div(e: &Env, a: i128, b: i128, c: i128) -> i128 {
    a.checked_mul(b)
        .and_then(|value| value.checked_div(c))
        .unwrap_or_else(|| panic_with_error!(e, VaultError::Overflow))
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::{Address as _, Ledger};
    use soroban_sdk::{Env, String};
    use test_token::{TestToken, TestTokenClient};

    fn setup() -> (
        Env,
        PensionVaultClient<'static>,
        TestTokenClient<'static>,
        Address,
        Address,
        Address,
        Address,
    ) {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().with_mut(|ledger| {
            ledger.timestamp = 1_000;
        });

        let admin = Address::generate(&env);
        let worker = Address::generate(&env);
        let platform = Address::generate(&env);
        let router = Address::generate(&env);

        let token_id = env.register(TestToken, (admin.clone(),));
        let token = TestTokenClient::new(&env, &token_id);
        let vault_id = env.register(PensionVault, (token_id.clone(), admin.clone()));
        let vault = PensionVaultClient::new(&env, &vault_id);
        vault.set_router(&router);

        (env, vault, token, admin, worker, platform, vault_id)
    }

    #[test]
    fn default_rate_is_five_percent() {
        let (_env, vault, _token, _admin, worker, _platform, _vault_id) = setup();
        assert_eq!(vault.rate(&worker), 500);
    }

    #[test]
    fn set_rate_and_clamp() {
        let (_env, vault, _token, _admin, worker, _platform, _vault_id) = setup();
        vault.set_rate(&worker, &1_000);
        assert_eq!(vault.rate(&worker), 1_000);
        assert!(vault.try_set_rate(&worker, &99).is_err());
        assert!(vault.try_set_rate(&worker, &2_001).is_err());
        assert_eq!(vault.rate(&worker), 1_000);
    }

    #[test]
    fn router_deposit_records_contribution() {
        let (_env, vault, _token, _admin, worker, _platform, _vault_id) = setup();
        let source = Symbol::new(&_env, "payout");
        vault.deposit_from_router(&worker, &500, &source);
        assert_eq!(vault.balance(&worker), 500);
        assert_eq!(vault.contributed(&worker), 500);
        assert_eq!(vault.matched(&worker), 0);
    }

    #[test]
    fn match_transfers_tokens_and_records_match() {
        let (env, vault, token, _admin, worker, platform, vault_id) = setup();
        token.mint(&platform, &1_000);
        let source = Symbol::new(&env, "platform_match");
        vault.match_funds(&platform, &worker, &250, &source);
        assert_eq!(vault.balance(&worker), 250);
        assert_eq!(vault.matched(&worker), 250);
        assert_eq!(vault.contributed(&worker), 0);
        assert_eq!(token.balance(&platform), 750);
        assert_eq!(token.balance(&vault_id), 250);
    }

    #[test]
    fn normal_withdraw_requires_unlock() {
        let (env, vault, token, _admin, worker, _platform, vault_id) = setup();
        token.mint(&vault_id, &1_000);
        let source = Symbol::new(&env, "payout");
        vault.deposit_from_router(&worker, &1_000, &source);

        let locked = vault.try_withdraw(&worker, &400);
        assert!(locked.is_err());

        vault.set_unlock(&worker, &1_100);
        env.ledger().with_mut(|ledger| {
            ledger.timestamp = 1_100;
        });
        vault.withdraw(&worker, &400);
        assert_eq!(vault.balance(&worker), 600);
        assert_eq!(token.balance(&worker), 400);
    }

    #[test]
    fn emergency_withdraw_applies_ten_percent_penalty() {
        let (env, vault, token, _admin, worker, _platform, vault_id) = setup();
        token.mint(&vault_id, &1_000);
        let source = Symbol::new(&env, "payout");
        vault.deposit_from_router(&worker, &1_000, &source);

        vault.emergency_withdraw(&worker, &1_000);
        assert_eq!(vault.balance(&worker), 0);
        assert_eq!(vault.penalty_pool(), 100);
        assert_eq!(token.balance(&worker), 900);
        assert_eq!(token.balance(&vault_id), 100);
    }

    #[test]
    fn rejects_invalid_withdrawals() {
        let (env, vault, token, _admin, worker, _platform, vault_id) = setup();
        token.mint(&vault_id, &500);
        let source = Symbol::new(&env, "payout");
        vault.deposit_from_router(&worker, &500, &source);
        vault.set_unlock(&worker, &1_100);
        env.ledger().with_mut(|ledger| {
            ledger.timestamp = 1_200;
        });

        assert!(vault.try_withdraw(&worker, &0).is_err());
        assert!(vault.try_withdraw(&worker, &501).is_err());
        assert!(vault.try_emergency_withdraw(&worker, &501).is_err());
    }

    #[test]
    fn rejects_short_unlock_window() {
        let (_env, vault, _token, _admin, worker, _platform, _vault_id) = setup();
        let result = vault.try_set_unlock(&worker, &1_000);
        assert!(result.is_err());
    }

    #[test]
    fn token_metadata_available() {
        let (env, _vault, token, _admin, _worker, _platform, _vault_id) = setup();
        assert_eq!(token.symbol(), String::from_str(&env, "prUSD"));
    }

    #[test]
    fn unauthorized_rate_change_fails() {
        let env = Env::default();
        let admin = Address::generate(&env);
        let worker = Address::generate(&env);
        let token_id = env.register(TestToken, (admin.clone(),));
        let vault_id = env.register(PensionVault, (token_id, admin));
        let vault = PensionVaultClient::new(&env, &vault_id);

        let result = vault.try_set_rate(&worker, &500);
        assert!(result.is_err());
    }

    #[test]
    fn direct_router_deposit_from_non_router_fails() {
        let (env, vault, _token, _admin, worker, _platform, _vault_id) = setup();
        env.mock_auths(&[]);
        let source = Symbol::new(&env, "payout");
        let result = vault.try_deposit_from_router(&worker, &500, &source);
        assert!(result.is_err());
    }

    #[test]
    fn unauthorized_match_fails() {
        let (env, vault, token, _admin, worker, platform, _vault_id) = setup();
        token.mint(&platform, &1_000);
        env.mock_auths(&[]);
        let source = Symbol::new(&env, "match");
        let result = vault.try_match_funds(&platform, &worker, &250, &source);
        assert!(result.is_err());
    }
}
