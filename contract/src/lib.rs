use soroban_sdk::{
    contract, contractimpl, contracttype,
    Address, Bytes, BytesN, Env, Map, String, Vec,
    token, panic_with_error,
    symbol_short,
};

// ─────────────────────────────────────────────────────────────────────────────
//  Error codes
// ─────────────────────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
#[repr(u32)]
pub enum EscrowError {
    // Auth
    Unauthorized       = 1,
    AlreadyInitialized = 2,
    NotInitialized     = 3,

    // State
    InvalidState       = 10,
    EscrowNotActive    = 11,
    EscrowCancelled    = 12,
    EscrowCompleted    = 13,

    // Milestone
    InvalidMilestoneId  = 20,
    MilestoneNotPending = 21,
    MilestoneNotSubmitted = 22,
    MilestoneNotApproved  = 23,
    AlreadySubmitted      = 24,
    NoActiveMilestone     = 25,

    // Funds
    InsufficientFunds   = 30,
    AmountMustBePositive = 31,
    TotalAmountMismatch  = 32,
    DepositAlreadyMade   = 33,

    // Params
    EmptyMilestones    = 40,
    TooManyMilestones  = 41,
    InvalidDeadline    = 42,
    InvalidAddress     = 43,
}

impl From<EscrowError> for soroban_sdk::Error {
    fn from(e: EscrowError) -> Self {
        soroban_sdk::Error::from_contract_error(e as u32)
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  Data types
// ─────────────────────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum EscrowStatus {
    /// Created but not yet funded
    Pending,
    /// Funded — work can begin
    Active,
    /// All milestones paid
    Completed,
    /// Cancelled by maintainer
    Cancelled,
}

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum MilestoneStatus {
    /// Awaiting contributor submission
    Pending,
    /// Contributor submitted proof
    Submitted,
    /// Maintainer approved — awaiting payment release
    Approved,
    /// Payment released to contributor
    Paid,
}

/// A single milestone within an escrow
#[contracttype]
#[derive(Clone, Debug)]
pub struct Milestone {
    pub id: u32,
    pub title: String,
    pub description: String,
    pub amount: i128,
    pub status: MilestoneStatus,
    /// IPFS CID, URL, or tx hash proving delivery
    pub proof: Option<Bytes>,
    pub submitted_at: Option<u64>,
    pub approved_at: Option<u64>,
    pub paid_at: Option<u64>,
    pub paid_tx_hash: Option<BytesN<32>>,
}

/// The main escrow state stored in contract storage
#[contracttype]
#[derive(Clone, Debug)]
pub struct EscrowState {
    pub maintainer: Address,
    pub contributor: Address,
    pub token: Address,
    pub total_amount: i128,
    pub released_amount: i128,
    pub status: EscrowStatus,
    pub title: String,
    pub description: String,
    pub created_at: u64,
    pub deadline: Option<u64>,
    pub milestones: Vec<Milestone>,
}

/// Parameters passed to `initialize`
#[contracttype]
#[derive(Clone, Debug)]
pub struct InitializeParams {
    pub maintainer: Address,
    pub contributor: Address,
    pub token: Address,
    pub title: String,
    pub description: String,
    pub deadline: Option<u64>,
    pub milestones: Vec<MilestoneParam>,
}

/// One milestone in the initialize params
#[contracttype]
#[derive(Clone, Debug)]
pub struct MilestoneParam {
    pub title: String,
    pub description: String,
    pub amount: i128,
}

// ─────────────────────────────────────────────────────────────────────────────
//  Storage keys
// ─────────────────────────────────────────────────────────────────────────────

#[contracttype]
pub enum DataKey {
    State,
    Admin,
}

// ─────────────────────────────────────────────────────────────────────────────
//  Events
// ─────────────────────────────────────────────────────────────────────────────

fn emit_initialized(env: &Env, maintainer: &Address, contributor: &Address, total: i128) {
    env.events().publish(
        (symbol_short!("init"), maintainer.clone()),
        (contributor.clone(), total),
    );
}

fn emit_deposited(env: &Env, from: &Address, amount: i128) {
    env.events().publish(
        (symbol_short!("deposit"), from.clone()),
        amount,
    );
}

fn emit_submitted(env: &Env, contributor: &Address, milestone_id: u32, proof: &Bytes) {
    env.events().publish(
        (symbol_short!("submit"), contributor.clone()),
        (milestone_id, proof.clone()),
    );
}

fn emit_approved(env: &Env, maintainer: &Address, milestone_id: u32) {
    env.events().publish(
        (symbol_short!("approve"), maintainer.clone()),
        milestone_id,
    );
}

fn emit_released(env: &Env, contributor: &Address, milestone_id: u32, amount: i128) {
    env.events().publish(
        (symbol_short!("release"), contributor.clone()),
        (milestone_id, amount),
    );
}

fn emit_cancelled(env: &Env, maintainer: &Address, refund: i128) {
    env.events().publish(
        (symbol_short!("cancel"), maintainer.clone()),
        refund,
    );
}

fn emit_completed(env: &Env, total_paid: i128) {
    env.events().publish(
        symbol_short!("complete"),
        total_paid,
    );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Contract
// ─────────────────────────────────────────────────────────────────────────────

#[contract]
pub struct EscrowContract;

#[contractimpl]
impl EscrowContract {

    /// Initialize the escrow. Must be called once before any other function.
    /// Validates params and stores initial Pending state.
    pub fn initialize(env: Env, params: InitializeParams) -> Result<(), EscrowError> {
        // Must not already be initialized
        if env.storage().instance().has(&DataKey::State) {
            return Err(EscrowError::AlreadyInitialized);
        }

        // Validate milestone list
        if params.milestones.is_empty() {
            return Err(EscrowError::EmptyMilestones);
        }
        if params.milestones.len() > 50 {
            return Err(EscrowError::TooManyMilestones);
        }

        // Validate amounts
        let mut total: i128 = 0;
        for m in params.milestones.iter() {
            if m.amount <= 0 {
                return Err(EscrowError::AmountMustBePositive);
            }
            total = total.checked_add(m.amount).ok_or(EscrowError::AmountMustBePositive)?;
        }

        // Validate deadline
        if let Some(dl) = params.deadline {
            let now = env.ledger().timestamp();
            if dl <= now {
                return Err(EscrowError::InvalidDeadline);
            }
        }

        // Build milestone list
        let mut milestones: Vec<Milestone> = Vec::new(&env);
        for (i, mp) in params.milestones.iter().enumerate() {
            milestones.push_back(Milestone {
                id: i as u32,
                title: mp.title.clone(),
                description: mp.description.clone(),
                amount: mp.amount,
                status: MilestoneStatus::Pending,
                proof: None,
                submitted_at: None,
                approved_at: None,
                paid_at: None,
                paid_tx_hash: None,
            });
        }

        let state = EscrowState {
            maintainer: params.maintainer.clone(),
            contributor: params.contributor.clone(),
            token: params.token,
            total_amount: total,
            released_amount: 0,
            status: EscrowStatus::Pending,
            title: params.title,
            description: params.description,
            created_at: env.ledger().timestamp(),
            deadline: params.deadline,
            milestones,
        };

        env.storage().instance().set(&DataKey::State, &state);

        emit_initialized(&env, &params.maintainer, &params.contributor, total);
        Ok(())
    }

    /// Deposit the full escrow amount. Must be called by maintainer after initialize.
    /// Activates the escrow once funds arrive.
    pub fn deposit(env: Env) -> Result<(), EscrowError> {
        let mut state = Self::load_state(&env)?;

        if state.status != EscrowStatus::Pending {
            return Err(EscrowError::DepositAlreadyMade);
        }

        // Maintainer must authorize
        state.maintainer.require_auth();

        // Pull tokens from maintainer into contract
        let token_client = token::Client::new(&env, &state.token);
        token_client.transfer(
            &state.maintainer,
            &env.current_contract_address(),
            &state.total_amount,
        );

        state.status = EscrowStatus::Active;
        env.storage().instance().set(&DataKey::State, &state);

        emit_deposited(&env, &state.maintainer, state.total_amount);
        Ok(())
    }

    /// Contributor submits proof for the next pending milestone.
    /// `proof` is an arbitrary byte string: URL, CID, or hash.
    pub fn submit_milestone(env: Env, milestone_id: u32, proof: Bytes) -> Result<(), EscrowError> {
        let mut state = Self::load_state(&env)?;
        Self::require_active(&state)?;

        state.contributor.require_auth();

        // Find the milestone
        let idx = Self::find_milestone_index(&state, milestone_id)?;
        let mut milestone = state.milestones.get(idx).unwrap();

        if milestone.status != MilestoneStatus::Pending {
            return Err(EscrowError::MilestoneNotPending);
        }

        // Ensure this is the active (lowest-index pending) milestone
        Self::require_active_milestone(&state, milestone_id)?;

        milestone.status = MilestoneStatus::Submitted;
        milestone.proof = Some(proof.clone());
        milestone.submitted_at = Some(env.ledger().timestamp());
        state.milestones.set(idx, milestone);

        env.storage().instance().set(&DataKey::State, &state);

        emit_submitted(&env, &state.contributor, milestone_id, &proof);
        Ok(())
    }

    /// Maintainer approves a submitted milestone.
    pub fn approve_milestone(env: Env, milestone_id: u32) -> Result<(), EscrowError> {
        let mut state = Self::load_state(&env)?;
        Self::require_active(&state)?;

        state.maintainer.require_auth();

        let idx = Self::find_milestone_index(&state, milestone_id)?;
        let mut milestone = state.milestones.get(idx).unwrap();

        if milestone.status != MilestoneStatus::Submitted {
            return Err(EscrowError::MilestoneNotSubmitted);
        }

        milestone.status = MilestoneStatus::Approved;
        milestone.approved_at = Some(env.ledger().timestamp());
        state.milestones.set(idx, milestone);

        env.storage().instance().set(&DataKey::State, &state);

        emit_approved(&env, &state.maintainer, milestone_id);
        Ok(())
    }

    /// Maintainer releases payment for an approved milestone to the contributor.
    pub fn release_payment(env: Env, milestone_id: u32) -> Result<i128, EscrowError> {
        let mut state = Self::load_state(&env)?;
        Self::require_active(&state)?;

        state.maintainer.require_auth();

        let idx = Self::find_milestone_index(&state, milestone_id)?;
        let mut milestone = state.milestones.get(idx).unwrap();

        if milestone.status != MilestoneStatus::Approved {
            return Err(EscrowError::MilestoneNotApproved);
        }

        let amount = milestone.amount;

        // Transfer tokens from contract to contributor
        let token_client = token::Client::new(&env, &state.token);
        token_client.transfer(
            &env.current_contract_address(),
            &state.contributor,
            &amount,
        );

        milestone.status = MilestoneStatus::Paid;
        milestone.paid_at = Some(env.ledger().timestamp());
        state.milestones.set(idx, milestone);
        state.released_amount += amount;

        // Check if all milestones are paid → mark completed
        let all_paid = state.milestones.iter().all(|m| m.status == MilestoneStatus::Paid);
        if all_paid {
            state.status = EscrowStatus::Completed;
            emit_completed(&env, state.released_amount);
        }

        env.storage().instance().set(&DataKey::State, &state);

        emit_released(&env, &state.contributor, milestone_id, amount);
        Ok(amount)
    }

    /// Maintainer cancels the escrow.
    /// Paid milestones stay paid. Remaining funds are refunded.
    pub fn cancel(env: Env) -> Result<i128, EscrowError> {
        let mut state = Self::load_state(&env)?;

        match state.status {
            EscrowStatus::Completed | EscrowStatus::Cancelled => {
                return Err(EscrowError::InvalidState);
            }
            _ => {}
        }

        state.maintainer.require_auth();

        let refund = state.total_amount - state.released_amount;

        if refund > 0 && state.status == EscrowStatus::Active {
            let token_client = token::Client::new(&env, &state.token);
            token_client.transfer(
                &env.current_contract_address(),
                &state.maintainer,
                &refund,
            );
        }

        state.status = EscrowStatus::Cancelled;
        env.storage().instance().set(&DataKey::State, &state);

        emit_cancelled(&env, &state.maintainer, refund);
        Ok(refund)
    }

    // ─────────────────────────────────────────────
    //  View functions
    // ─────────────────────────────────────────────

    /// Returns the full escrow state.
    pub fn get_state(env: Env) -> Result<EscrowState, EscrowError> {
        Self::load_state(&env)
    }

    /// Returns a single milestone by ID.
    pub fn get_milestone(env: Env, milestone_id: u32) -> Result<Milestone, EscrowError> {
        let state = Self::load_state(&env)?;
        let idx = Self::find_milestone_index(&state, milestone_id)?;
        Ok(state.milestones.get(idx).unwrap())
    }

    /// Returns all milestones.
    pub fn get_milestones(env: Env) -> Result<Vec<Milestone>, EscrowError> {
        let state = Self::load_state(&env)?;
        Ok(state.milestones)
    }

    /// Returns the index (0-based) of the current active milestone,
    /// or None if all are paid or escrow is not active.
    pub fn get_active_milestone_id(env: Env) -> Result<Option<u32>, EscrowError> {
        let state = Self::load_state(&env)?;
        if state.status != EscrowStatus::Active {
            return Ok(None);
        }
        Ok(Self::find_first_pending(&state))
    }

    // ─────────────────────────────────────────────
    //  Internal helpers
    // ─────────────────────────────────────────────

    fn load_state(env: &Env) -> Result<EscrowState, EscrowError> {
        env.storage()
            .instance()
            .get::<DataKey, EscrowState>(&DataKey::State)
            .ok_or(EscrowError::NotInitialized)
    }

    fn require_active(state: &EscrowState) -> Result<(), EscrowError> {
        match state.status {
            EscrowStatus::Active => Ok(()),
            EscrowStatus::Cancelled => Err(EscrowError::EscrowCancelled),
            EscrowStatus::Completed => Err(EscrowError::EscrowCompleted),
            EscrowStatus::Pending => Err(EscrowError::EscrowNotActive),
        }
    }

    fn find_milestone_index(state: &EscrowState, id: u32) -> Result<u32, EscrowError> {
        for (i, m) in state.milestones.iter().enumerate() {
            if m.id == id {
                return Ok(i as u32);
            }
        }
        Err(EscrowError::InvalidMilestoneId)
    }

    fn find_first_pending(state: &EscrowState) -> Option<u32> {
        for m in state.milestones.iter() {
            if m.status == MilestoneStatus::Pending || m.status == MilestoneStatus::Submitted {
                return Some(m.id);
            }
        }
        None
    }

    /// Ensures the given milestone_id is the current active one (lowest id that's Pending/Submitted).
    fn require_active_milestone(state: &EscrowState, milestone_id: u32) -> Result<(), EscrowError> {
        let active = Self::find_first_pending(state);
        match active {
            Some(id) if id == milestone_id => Ok(()),
            Some(_) => Err(EscrowError::MilestoneNotPending),
            None => Err(EscrowError::NoActiveMilestone),
        }
    }
}

mod test;
