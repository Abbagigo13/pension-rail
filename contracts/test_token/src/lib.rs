#![no_std]

use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, panic_with_error, symbol_short, Address,
    Env, String,
};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    Balance(Address),
    TotalSupply,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum TokenError {
    InvalidAmount = 1,
    InsufficientBalance = 2,
    Overflow = 3,
}

#[contract]
pub struct TestToken;

#[contractimpl]
impl TestToken {
    pub fn __constructor(e: Env, admin: Address) {
        e.storage().instance().set(&DataKey::Admin, &admin);
        e.storage().instance().set(&DataKey::TotalSupply, &0i128);
    }

    pub fn mint(e: Env, to: Address, amount: i128) {
        if amount <= 0 {
            panic_with_error!(&e, TokenError::InvalidAmount);
        }
        let admin: Address = e
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("admin not set");
        admin.require_auth();

        let current = Self::balance(e.clone(), to.clone());
        let next = current
            .checked_add(amount)
            .unwrap_or_else(|| panic_with_error!(&e, TokenError::Overflow));
        let supply: i128 = e
            .storage()
            .instance()
            .get(&DataKey::TotalSupply)
            .unwrap_or(0);
        let next_supply = supply
            .checked_add(amount)
            .unwrap_or_else(|| panic_with_error!(&e, TokenError::Overflow));

        let key = DataKey::Balance(to.clone());
        e.storage().persistent().set(&key, &next);
        e.storage().persistent().extend_ttl(&key, 100, 5_000);
        e.storage().instance().set(&DataKey::TotalSupply, &next_supply);

        e.events().publish((symbol_short!("mint"), to), amount);
    }

    pub fn transfer(e: Env, from: Address, to: Address, amount: i128) {
        if amount <= 0 {
            panic_with_error!(&e, TokenError::InvalidAmount);
        }
        from.require_auth();

        let from_key = DataKey::Balance(from.clone());
        let from_balance: i128 = e.storage().persistent().get(&from_key).unwrap_or(0);
        if from_balance < amount {
            panic_with_error!(&e, TokenError::InsufficientBalance);
        }

        let next_from = from_balance
            .checked_sub(amount)
            .unwrap_or_else(|| panic_with_error!(&e, TokenError::Overflow));
        e.storage().persistent().set(&from_key, &next_from);
        e.storage().persistent().extend_ttl(&from_key, 100, 5_000);

        if from != to {
            let to_key = DataKey::Balance(to.clone());
            let to_balance: i128 = e.storage().persistent().get(&to_key).unwrap_or(0);
            let next_to = to_balance
                .checked_add(amount)
                .unwrap_or_else(|| panic_with_error!(&e, TokenError::Overflow));
            e.storage().persistent().set(&to_key, &next_to);
            e.storage().persistent().extend_ttl(&to_key, 100, 5_000);
        }

        e.events().publish((symbol_short!("transfer"), from, to), amount);
    }

    pub fn balance(e: Env, id: Address) -> i128 {
        e.storage()
            .persistent()
            .get(&DataKey::Balance(id))
            .unwrap_or(0)
    }

    pub fn total_supply(e: Env) -> i128 {
        e.storage()
            .instance()
            .get(&DataKey::TotalSupply)
            .unwrap_or(0)
    }

    pub fn decimals(_e: Env) -> u32 {
        7
    }

    pub fn name(e: Env) -> String {
        String::from_str(&e, "PensionRail Test USD")
    }

    pub fn symbol(e: Env) -> String {
        String::from_str(&e, "prUSD")
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::Env;

    fn setup() -> (Env, TestTokenClient<'static>, Address, Address) {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::generate(&env);
        let user = Address::generate(&env);
        let contract_id = env.register(TestToken, (admin.clone(),));
        let client = TestTokenClient::new(&env, &contract_id);
        (env, client, admin, user)
    }

    #[test]
    fn mints_and_transfers() {
        let (env, client, _admin, user) = setup();
        let other = Address::generate(&env);
        client.mint(&user, &10_000);
        assert_eq!(client.balance(&user), 10_000);
        assert_eq!(client.total_supply(), 10_000);

        client.transfer(&user, &other, &4_000);
        assert_eq!(client.balance(&user), 6_000);
        assert_eq!(client.balance(&other), 4_000);
    }

    #[test]
    fn rejects_overdraft() {
        let (env, client, _admin, user) = setup();
        let other = Address::generate(&env);
        client.mint(&user, &100);
        let result = client.try_transfer(&user, &other, &101);
        assert!(result.is_err());
        assert_eq!(client.balance(&user), 100);
    }

    #[test]
    fn metadata() {
        let (_env, client, _admin, _user) = setup();
        assert_eq!(client.decimals(), 7);
        assert_eq!(client.symbol(), String::from_str(&_env, "prUSD"));
    }
}
