#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger, LedgerInfo},
    vec, Address, Bytes, Env, String,
};

// ─────────────────────────────────────────────────────────────────────────────
//  Test helpers
// ─────────────────────────────────────────────────────────────────────────────

fn create_test_env() -> (Env, Address, Address, Address, Address) {
    let env = Env::default();
    env.mock_all_auths();

    let token_admin = Address::generate(&env);
    let maintainer = Address::generate(&env);
    let contributor = Address::generate(&env);

    // Deploy a simple token (use the built-in test token)
    let token = env.register_stellar_asset_contract_v2(token_admin.clone());
    let token_address = token.address();

    // Mint some tokens to the maintainer
    let token_client = soroban_sdk::token::StellarAssetClient::new(&env, &token_address);
    token_client.mint(&maintainer, &1_000_000_000_i128); // 100 XLM (7 decimals)

    (env, maintainer, contributor, token_address, token_admin)
}

fn default_milestones(env: &Env) -> soroban_sdk::Vec<MilestoneParam> {
    vec![
        env,
        MilestoneParam {
            title: String::from_str(env, "Design"),
            description: String::from_str(env, "UI mockups"),
            amount: 300_000_000, // 30 XLM
        },
        MilestoneParam {
            title: String::from_str(env, "Implementation"),
            description: String::from_str(env, "Frontend code"),
            amount: 500_000_000, // 50 XLM
        },
        MilestoneParam {
            title: String::from_str(env, "Testing"),
            description: String::from_str(env, "QA & deploy"),
            amount: 200_000_000, // 20 XLM
        },
    ]
}

fn setup_active_escrow(env: &Env) -> (Address, Address, Address, Address) {
    let (env2, maintainer, contributor, token, _) = create_test_env();
    // We can't return env from inner function since it's consumed; this helper
    // is just illustrative — use `register_contract` pattern below.
    (maintainer, contributor, token, Address::generate(&env))
}

fn register_contract(env: &Env) -> EscrowContractClient {
    let contract_id = env.register_contract(None, EscrowContract);
    EscrowContractClient::new(env, &contract_id)
}

// ─────────────────────────────────────────────────────────────────────────────
//  initialize
// ─────────────────────────────────────────────────────────────────────────────

#[test]
fn test_initialize_success() {
    let env = Env::default();
    env.mock_all_auths();

    let maintainer = Address::generate(&env);
    let contributor = Address::generate(&env);
    let token = Address::generate(&env);
    let client = register_contract(&env);

    let result = client.initialize(&InitializeParams {
        maintainer: maintainer.clone(),
        contributor: contributor.clone(),
        token: token.clone(),
        title: String::from_str(&env, "Test Escrow"),
        description: String::from_str(&env, "A test"),
        deadline: None,
        milestones: default_milestones(&env),
    });

    assert!(result.is_ok());

    let state = client.get_state().unwrap();
    assert_eq!(state.status, EscrowStatus::Pending);
    assert_eq!(state.total_amount, 1_000_000_000); // 30+50+20 XLM
    assert_eq!(state.milestones.len(), 3);
}

#[test]
fn test_initialize_empty_milestones_fails() {
    let env = Env::default();
    env.mock_all_auths();

    let client = register_contract(&env);
    let result = client.try_initialize(&InitializeParams {
        maintainer: Address::generate(&env),
        contributor: Address::generate(&env),
        token: Address::generate(&env),
        title: String::from_str(&env, "Bad"),
        description: String::from_str(&env, ""),
        deadline: None,
        milestones: soroban_sdk::Vec::new(&env),
    });

    assert!(result.is_err());
}

#[test]
fn test_initialize_twice_fails() {
    let env = Env::default();
    env.mock_all_auths();

    let client = register_contract(&env);
    let params = InitializeParams {
        maintainer: Address::generate(&env),
        contributor: Address::generate(&env),
        token: Address::generate(&env),
        title: String::from_str(&env, "Escrow"),
        description: String::from_str(&env, ""),
        deadline: None,
        milestones: default_milestones(&env),
    };

    client.initialize(&params.clone()).unwrap();
    let result = client.try_initialize(&params);
    assert!(result.is_err());
}

// ─────────────────────────────────────────────────────────────────────────────
//  Full lifecycle
// ─────────────────────────────────────────────────────────────────────────────

#[test]
fn test_full_lifecycle() {
    let env = Env::default();
    env.mock_all_auths();

    let maintainer = Address::generate(&env);
    let contributor = Address::generate(&env);

    // Deploy token and mint to maintainer
    let token_address = {
        let admin = Address::generate(&env);
        let t = env.register_stellar_asset_contract_v2(admin.clone());
        let tc = soroban_sdk::token::StellarAssetClient::new(&env, &t.address());
        tc.mint(&maintainer, &1_000_000_000_i128);
        t.address()
    };

    let client = register_contract(&env);

    // 1. Initialize
    client.initialize(&InitializeParams {
        maintainer: maintainer.clone(),
        contributor: contributor.clone(),
        token: token_address.clone(),
        title: String::from_str(&env, "Full Test"),
        description: String::from_str(&env, "desc"),
        deadline: None,
        milestones: default_milestones(&env),
    }).unwrap();

    // 2. Deposit
    client.deposit().unwrap();
    let state = client.get_state().unwrap();
    assert_eq!(state.status, EscrowStatus::Active);

    // 3. Submit milestone 0
    let proof = Bytes::from_slice(&env, b"https://github.com/pr/1");
    client.submit_milestone(&0u32, &proof).unwrap();

    let m0 = client.get_milestone(&0u32).unwrap();
    assert_eq!(m0.status, MilestoneStatus::Submitted);

    // 4. Approve milestone 0
    client.approve_milestone(&0u32).unwrap();
    let m0 = client.get_milestone(&0u32).unwrap();
    assert_eq!(m0.status, MilestoneStatus::Approved);

    // 5. Release milestone 0
    client.release_payment(&0u32).unwrap();
    let m0 = client.get_milestone(&0u32).unwrap();
    assert_eq!(m0.status, MilestoneStatus::Paid);

    let state = client.get_state().unwrap();
    assert_eq!(state.released_amount, 300_000_000);
    assert_eq!(state.status, EscrowStatus::Active); // Not complete yet

    // 6. Complete milestones 1 and 2
    for id in [1u32, 2u32] {
        let p = Bytes::from_slice(&env, b"proof");
        client.submit_milestone(&id, &p).unwrap();
        client.approve_milestone(&id).unwrap();
        client.release_payment(&id).unwrap();
    }

    // 7. All done
    let state = client.get_state().unwrap();
    assert_eq!(state.status, EscrowStatus::Completed);
    assert_eq!(state.released_amount, 1_000_000_000);

    // Check contributor received funds
    let token_client = soroban_sdk::token::Client::new(&env, &token_address);
    assert_eq!(token_client.balance(&contributor), 1_000_000_000);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Cancellation
// ─────────────────────────────────────────────────────────────────────────────

#[test]
fn test_cancel_after_partial_payment() {
    let env = Env::default();
    env.mock_all_auths();

    let maintainer = Address::generate(&env);
    let contributor = Address::generate(&env);

    let token_address = {
        let admin = Address::generate(&env);
        let t = env.register_stellar_asset_contract_v2(admin.clone());
        let tc = soroban_sdk::token::StellarAssetClient::new(&env, &t.address());
        tc.mint(&maintainer, &1_000_000_000_i128);
        t.address()
    };

    let client = register_contract(&env);
    client.initialize(&InitializeParams {
        maintainer: maintainer.clone(),
        contributor: contributor.clone(),
        token: token_address.clone(),
        title: String::from_str(&env, "Cancel Test"),
        description: String::from_str(&env, ""),
        deadline: None,
        milestones: default_milestones(&env),
    }).unwrap();

    client.deposit().unwrap();

    // Pay first milestone
    let proof = Bytes::from_slice(&env, b"proof");
    client.submit_milestone(&0u32, &proof).unwrap();
    client.approve_milestone(&0u32).unwrap();
    client.release_payment(&0u32).unwrap();

    // Cancel — remaining 70 XLM should be refunded
    client.cancel().unwrap();

    let state = client.get_state().unwrap();
    assert_eq!(state.status, EscrowStatus::Cancelled);

    let token_client = soroban_sdk::token::Client::new(&env, &token_address);
    // Contributor got 300_000_000 (milestone 0)
    assert_eq!(token_client.balance(&contributor), 300_000_000);
    // Maintainer got back 700_000_000 refund (started with 1B, deposited 1B, refunded 700M)
    assert_eq!(token_client.balance(&maintainer), 700_000_000);
}

#[test]
fn test_cancel_before_deposit() {
    let env = Env::default();
    env.mock_all_auths();

    let client = register_contract(&env);
    client.initialize(&InitializeParams {
        maintainer: Address::generate(&env),
        contributor: Address::generate(&env),
        token: Address::generate(&env),
        title: String::from_str(&env, "E"),
        description: String::from_str(&env, ""),
        deadline: None,
        milestones: default_milestones(&env),
    }).unwrap();

    // Cancel in Pending state (no refund to transfer since not deposited)
    client.cancel().unwrap();
    let state = client.get_state().unwrap();
    assert_eq!(state.status, EscrowStatus::Cancelled);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Edge cases
// ─────────────────────────────────────────────────────────────────────────────

#[test]
fn test_submit_wrong_order_fails() {
    let env = Env::default();
    env.mock_all_auths();

    let maintainer = Address::generate(&env);
    let contributor = Address::generate(&env);
    let token_address = {
        let admin = Address::generate(&env);
        let t = env.register_stellar_asset_contract_v2(admin.clone());
        let tc = soroban_sdk::token::StellarAssetClient::new(&env, &t.address());
        tc.mint(&maintainer, &1_000_000_000_i128);
        t.address()
    };

    let client = register_contract(&env);
    client.initialize(&InitializeParams {
        maintainer,
        contributor,
        token: token_address,
        title: String::from_str(&env, "E"),
        description: String::from_str(&env, ""),
        deadline: None,
        milestones: default_milestones(&env),
    }).unwrap();
    client.deposit().unwrap();

    // Try to submit milestone 1 before milestone 0
    let proof = Bytes::from_slice(&env, b"proof");
    let result = client.try_submit_milestone(&1u32, &proof);
    assert!(result.is_err());
}

#[test]
fn test_release_before_approve_fails() {
    let env = Env::default();
    env.mock_all_auths();

    let maintainer = Address::generate(&env);
    let contributor = Address::generate(&env);
    let token_address = {
        let admin = Address::generate(&env);
        let t = env.register_stellar_asset_contract_v2(admin.clone());
        let tc = soroban_sdk::token::StellarAssetClient::new(&env, &t.address());
        tc.mint(&maintainer, &1_000_000_000_i128);
        t.address()
    };

    let client = register_contract(&env);
    client.initialize(&InitializeParams {
        maintainer,
        contributor,
        token: token_address,
        title: String::from_str(&env, "E"),
        description: String::from_str(&env, ""),
        deadline: None,
        milestones: default_milestones(&env),
    }).unwrap();
    client.deposit().unwrap();

    // Submit but don't approve
    let proof = Bytes::from_slice(&env, b"proof");
    client.submit_milestone(&0u32, &proof).unwrap();

    let result = client.try_release_payment(&0u32);
    assert!(result.is_err());
}
