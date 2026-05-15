# Stellar Milestone Escrow

An open-source, non-custodial milestone-based escrow platform built on Stellar/Soroban. Lock project funds in a smart contract, define milestones, and release payments as work gets done — no trust required.

[![CI](https://github.com/your-org/stellar-milestone-escrow/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/stellar-milestone-escrow/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## How it works

```
Maintainer creates escrow ──► Deposits total funds ──► Contributor submits work
                                                              │
                                        Maintainer reviews ◄─┘
                                              │
                                     Approve & release payment
                                              │
                               Repeat for each milestone ──► Escrow complete
```

1. **Maintainer** defines a project: title, contributor wallet, token, milestones with amounts
2. Funds are locked in a **Soroban smart contract** — not with a third party
3. **Contributor** submits a proof link for each milestone in order
4. **Maintainer** approves and releases each payment
5. If cancelled, paid milestones remain paid; remaining funds are refunded

---

## Project structure

```
stellar-milestone-escrow/
├── contract/                # Rust/Soroban smart contract (Part 1)
│   ├── src/
│   │   ├── lib.rs           # Contract logic
│   │   └── test.rs          # Unit tests
│   ├── Cargo.toml
│   └── README.md
│
├── frontend/                # Next.js 14 frontend (Parts 2 & 3)
│   ├── app/                 # Pages (landing, create, escrows, dashboard, my-work)
│   ├── components/          # UI components
│   ├── hooks/               # React hooks (wallet, escrows, transactions)
│   ├── lib/stellar/         # Contract client, wallet, network config
│   ├── types/               # TypeScript types
│   └── README.md
│
├── scripts/                 # Tooling (Part 4)
│   ├── setup.sh             # One-time dev environment setup
│   ├── deploy.sh            # Deploy contract to any network
│   └── test-integration.sh  # Live end-to-end test
│
└── .github/
    └── workflows/ci.yml     # GitHub Actions: contract tests + frontend build
```

---

## Quick start

### Prerequisites

- [Rust](https://rustup.rs) (for contract)
- [Node.js 18+](https://nodejs.org) (for frontend)
- [Stellar CLI](https://developers.stellar.org/docs/tools/stellar-cli)
- [Freighter wallet](https://freighter.app) browser extension

### 1. Run setup

```bash
git clone https://github.com/your-org/stellar-milestone-escrow
cd stellar-milestone-escrow
./scripts/setup.sh
```

This installs Rust/wasm target, Stellar CLI, npm deps, creates a testnet identity, and generates `.env.local`.

### 2. Deploy the contract

```bash
./scripts/deploy.sh testnet
```

This builds the WASM, deploys to Stellar testnet, and writes the contract ID to `frontend/.env.local` automatically.

### 3. Start the frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Contract

The Soroban smart contract (`contract/`) is written in Rust and compiled to WASM.

```bash
cd contract

# Build
cargo build --target wasm32-unknown-unknown --release

# Test
cargo test

# Check
cargo clippy && cargo fmt --check
```

See [contract/README.md](contract/README.md) for full contract API, events, and error codes.

### Contract functions

| Function | Who | Description |
|---|---|---|
| `initialize(params)` | — | Set up escrow with milestones |
| `deposit()` | Maintainer | Fund the escrow, activate it |
| `submit_milestone(id, proof)` | Contributor | Submit proof of work |
| `approve_milestone(id)` | Maintainer | Approve submitted work |
| `release_payment(id)` | Maintainer | Pay the contributor |
| `cancel()` | Maintainer | Cancel + refund remaining |
| `get_state()` | Anyone | Read full state |

---

## Frontend

The Next.js frontend (`frontend/`) connects to the deployed contract via Freighter wallet and the Soroban RPC.

### Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/create` | Create a new escrow |
| `/escrows` | Browse all escrows |
| `/escrows/[id]` | Escrow detail + milestone timeline |
| `/dashboard` | Maintainer dashboard |
| `/my-work` | Contributor dashboard |

### Environment variables

Copy `frontend/.env.example` to `frontend/.env.local`:

```env
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_ESCROW_CONTRACT_ID=C...
NEXT_PUBLIC_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
```

See [frontend/README.md](frontend/README.md) for full docs.

---

## Integration tests

Run the full lifecycle end-to-end against a real testnet:

```bash
./scripts/test-integration.sh testnet
```

This deploys a fresh contract, then walks through: initialize → deposit → submit → approve → release for all milestones, verifying state at each step.

---

## Architecture decisions

**Why one contract per escrow?** Each escrow is a separate deployed contract instance. This gives clean isolation — one buggy/cancelled escrow can't affect others — and lets both parties verify the exact deployed code before funding.

**Why no indexer contract?** Soroban doesn't have native contract-to-contract enumeration. The frontend uses a local registry (localStorage) of known contract IDs. For production, swap this for a Horizon event-streaming backend or a dedicated indexer.

**Why milestones must be sequential?** This prevents cherry-picking later milestones before earlier deliverables are done. The contract enforces that only the lowest-ID pending milestone can be submitted.

**Why no dispute mechanism?** Scope-creep. Disputes are handled off-chain (conversation, legal). On-chain: maintainer can cancel (returning remaining funds), and the contributor keeps all already-paid milestones.

---

## Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

Good first issues:
- Add USDC/EURC token support
- Build an off-chain event indexer
- Add deadline enforcement in the contract
- Implement a factory contract for easier deployment
- Add multi-language support (i18n)

---

## License

MIT — see [LICENSE](LICENSE).
