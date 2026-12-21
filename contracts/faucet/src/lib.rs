#![no_std]

use soroban_sdk::{
    contract, contractclient, contracterror, contractimpl, contracttype, panic_with_error,
    symbol_short, Address, Env,
};

#[contractclient(name = "TokenClient")]
pub trait Token {
    fn transfer(from: Address, to: Address, amount: i128);
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Token,
    Admin,
    Amount,
    Cooldown,
    LastClaim(Address),
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum FaucetError {
    InvalidAmount = 1,
    Cooldown = 2,
    NotInitialized = 3,
    Overflow = 4,
}

#[contract]
pub struct PensionFaucet;

#[contractimpl]
impl PensionFaucet {
    pub fn __constructor(e: Env, token: Address, admin: Address, amount: i128, cooldown: u64) {
        if amount <= 0 {
            panic_with_error!(&e, FaucetError::InvalidAmount);
        }
        e.storage().instance().set(&DataKey::Token, &token);
        e.storage().instance().set(&DataKey::Admin, &admin);
        e.storage().instance().set(&DataKey::Amount, &amount);
        e.storage().instance().set(&DataKey::Cooldown, &cooldown);
        e.storage().instance().extend_ttl(100, 5_000);
    }

    pub fn claim(e: Env, recipient: Address) {
        recipient.require_auth();

        let now = e.ledger().timestamp();
        let cooldown: u64 = e
            .storage()
            .instance()
            .get(&DataKey::Cooldown)
            .unwrap_or_else(|| panic_with_error!(&e, FaucetError::NotInitialized));
        let last: u64 = e
            .storage()
            .persistent()
            .get(&DataKey::LastClaim(recipient.clone()))
            .unwrap_or(0);

        if last > 0 {
            let next = last
                .checked_add(cooldown)
                .unwrap_or_else(|| panic_with_error!(&e, FaucetError::Overflow));
            if now < next {
                panic_with_error!(&e, FaucetError::Cooldown);
            }
        }

        let amount: i128 = e
            .storage()
            .instance()
            .get(&DataKey::Amount)
            .unwrap_or_else(|| panic_with_error!(&e, FaucetError::NotInitialized));
        let token: Address = e
            .storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, FaucetError::NotInitialized));

        let claim_key = DataKey::LastClaim(recipient.clone());
        e.storage().persistent().set(&claim_key, &now);
        e.storage().persistent().extend_ttl(&claim_key, 100, 5_000);

        TokenClient::new(&e, &token).transfer(&e.current_contract_address(), &recipient, &amount);

        e.events()
            .publish((symbol_short!("claim"), recipient), amount);
    }

    pub fn token(e: Env) -> Address {
        e.storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap_or_else(|| panic_with_error!(&e, FaucetError::NotInitialized))
    }

    pub fn claim_amount(e: Env) -> i128 {
        e.storage()
            .instance()
            .get(&DataKey::Amount)
            .unwrap_or_else(|| panic_with_error!(&e, FaucetError::NotInitialized))
    }

    pub fn cooldown(e: Env) -> u64 {
        e.storage()
            .instance()
            .get(&DataKey::Cooldown)
            .unwrap_or_else(|| panic_with_error!(&e, FaucetError::NotInitialized))
    }

    pub fn last_claim(e: Env, recipient: Address) -> u64 {
        e.storage()
            .persistent()
            .get(&DataKey::LastClaim(recipient))
            .unwrap_or(0)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::{Address as _, Ledger};
    use soroban_sdk::Env;
    use test_token::{TestToken, TestTokenClient};

    fn setup() -> (Env, PensionFaucetClient<'static>, TestTokenClient<'static>, Address, Address) {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().with_mut(|ledger| {
            ledger.timestamp = 1_000;
        });

        let admin = Address::generate(&env);
        let recipient = Address::generate(&env);
        let token_id = env.register(TestToken, (admin.clone(),));
        let token = TestTokenClient::new(&env, &token_id);
        let faucet_id = env.register(
            PensionFaucet,
            (token_id.clone(), admin.clone(), 100_000i128, 3_600u64),
        );
        let faucet = PensionFaucetClient::new(&env, &faucet_id);
        token.mint(&admin, &1_000_000);
        token.transfer(&admin, &faucet_id, &1_000_000);

        (env, faucet, token, admin, recipient)
    }

    #[test]
    fn claim_transfers_amount() {
        let (_env, faucet, token, _admin, recipient) = setup();
        faucet.claim(&recipient);
        assert_eq!(token.balance(&recipient), 100_000);
        assert_eq!(faucet.last_claim(&recipient), 1_000);
        assert_eq!(faucet.claim_amount(), 100_000);
    }

    #[test]
    fn cooldown_blocks_second_claim() {
        let (_env, faucet, token, _admin, recipient) = setup();
        faucet.claim(&recipient);
        assert!(faucet.try_claim(&recipient).is_err());
        assert_eq!(token.balance(&recipient), 100_000);
    }

    #[test]
    fn claim_after_cooldown_succeeds() {
        let (env, faucet, token, _admin, recipient) = setup();
        faucet.claim(&recipient);
        env.ledger().with_mut(|ledger| {
            ledger.timestamp = 1_000 + 3_600;
        });
        faucet.claim(&recipient);
        assert_eq!(token.balance(&recipient), 200_000);
    }

    #[test]
    fn unauthorized_claim_fails() {
        let (env, faucet, _token, _admin, recipient) = setup();
        env.mock_auths(&[]);
        assert!(faucet.try_claim(&recipient).is_err());
    }
}
