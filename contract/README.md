# Contract — Stellar Milestone Escrow

Soroban smart contract (Rust) implementing milestone-based escrow on Stellar.

## Overview

Each deployed contract instance represents a single escrow between a **maintainer** (project owner) and a **contributor** (worker). Funds are locked in the contract and released milestone by milestone as work is approved.

## State machine

```
Pending  ──deposit()──►  Active  ──all paid──►  Completed
   │                        │
   └──cancel()──►  Cancelled ◄──cancel()────────┘
```

## Contract functions

| Function | Auth | Description |
|---|---|---|
| `initialize(params)` | — | Create the escrow. Validates params, stores initial state. |
| `deposit()` | Maintainer | Transfer total amount into contract. Activates escrow. |
| `submit_milestone(id, proof)` | Contributor | Submit proof for the active milestone. |
| `approve_milestone(id)` | Maintainer | Approve a submitted milestone. |
| `release_payment(id)` | Maintainer | Transfer approved milestone amount to contributor. |
| `cancel()` | Maintainer | Cancel escrow. Refunds unlocked funds; paid milestones stay paid. |
| `get_state()` | — | Read full escrow state. |
| `get_milestone(id)` | — | Read a single milestone. |
| `get_milestones()` | — | Read all milestones. |
| `get_active_milestone_id()` | — | Get ID of the current active milestone. |

## Milestone flow

Milestones must be completed **in order** (lowest ID first). Each milestone goes through:

```
Pending → Submitted (by contributor) → Approved (by maintainer) → Paid (by maintainer)
```

## Build

```bash
cd contract

# Build WASM
cargo build --target wasm32-unknown-unknown --release

# Run tests
cargo test

# Optimized WASM for deployment
cargo build --target wasm32-unknown-unknown --profile release
```

The compiled WASM will be at `target/wasm32-unknown-unknown/release/stellar_milestone_escrow.wasm`.

## Deploy

See `../scripts/deploy.sh` for automated deployment to testnet.

```bash
# Manual deploy
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/stellar_milestone_escrow.wasm \
  --source <YOUR_SECRET_KEY> \
  --network testnet
```

## Events

| Topic | Data | Fired when |
|---|---|---|
| `("init", maintainer)` | `(contributor, total)` | `initialize()` |
| `("deposit", from)` | `amount` | `deposit()` |
| `("submit", contributor)` | `(milestone_id, proof)` | `submit_milestone()` |
| `("approve", maintainer)` | `milestone_id` | `approve_milestone()` |
| `("release", contributor)` | `(milestone_id, amount)` | `release_payment()` |
| `("cancel", maintainer)` | `refund_amount` | `cancel()` |
| `"complete"` | `total_paid` | All milestones paid |

## Error codes

| Code | Name | Meaning |
|---|---|---|
| 1 | `Unauthorized` | Caller is not the required party |
| 2 | `AlreadyInitialized` | `initialize()` called twice |
| 10 | `InvalidState` | Operation not valid in current state |
| 11 | `EscrowNotActive` | Operation requires Active status |
| 20 | `InvalidMilestoneId` | Milestone ID not found |
| 21 | `MilestoneNotPending` | Milestone is not in Pending state |
| 22 | `MilestoneNotSubmitted` | Milestone is not in Submitted state |
| 23 | `MilestoneNotApproved` | Milestone is not in Approved state |
| 24 | `AlreadySubmitted` | Milestone already has a submission |
| 30 | `InsufficientFunds` | Contract balance too low |
| 31 | `AmountMustBePositive` | Milestone amount must be > 0 |
| 32 | `TotalAmountMismatch` | Deposit amount != sum of milestones |
| 40 | `EmptyMilestones` | No milestones provided |
| 41 | `TooManyMilestones` | More than 50 milestones |
| 42 | `InvalidDeadline` | Deadline is in the past |
