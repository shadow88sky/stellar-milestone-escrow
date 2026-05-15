# Frontend — Stellar Milestone Escrow

The Next.js 14 frontend for the Stellar Milestone Escrow platform. Built with TypeScript, Tailwind CSS, and Freighter wallet integration.

## Tech Stack

| Tool | Purpose |
|---|---|
| Next.js 14 (App Router) | Framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Freighter API | Stellar wallet |
| Stellar SDK | Blockchain interaction |
| React Hook Form + Zod | Form validation |
| Zustand | State management |
| react-hot-toast | Notifications |

## Getting Started

### Prerequisites

- Node.js 18+
- [Freighter wallet](https://freighter.app) browser extension
- A funded Stellar testnet account (use [Friendbot](https://friendbot.stellar.org))

### Install & run

```bash
cd frontend

# Install dependencies
npm install

# Copy env file
cp .env.example .env.local

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_STELLAR_NETWORK` | `testnet` \| `mainnet` \| `futurenet` |
| `NEXT_PUBLIC_ESCROW_CONTRACT_ID` | Deployed Soroban contract ID (from Part 1) |
| `NEXT_PUBLIC_STELLAR_RPC_URL` | Soroban RPC endpoint |
| `NEXT_PUBLIC_STELLAR_HORIZON_URL` | Horizon endpoint |

See `.env.example` for a full template.

## Project Structure

```
frontend/
├── app/                        # Next.js App Router pages
│   ├── page.tsx                # Landing page
│   ├── create/page.tsx         # Create new escrow
│   ├── escrows/page.tsx        # Browse all escrows
│   ├── escrows/[id]/page.tsx   # Escrow detail
│   ├── dashboard/page.tsx      # Maintainer dashboard
│   └── my-work/page.tsx        # Contributor dashboard
│
├── components/
│   ├── layout/                 # Navbar, Footer, PageContainer, DashboardLayout
│   ├── wallet/                 # ConnectWalletButton, WalletAddressBadge, NetworkBadge
│   ├── escrow/                 # EscrowCard, EscrowSummaryCard, EscrowStatusBadge, etc.
│   ├── milestone/              # MilestoneCard, MilestoneTimeline, MilestoneSubmitForm
│   ├── forms/                  # CreateEscrowForm, MilestoneFormRow, TokenSelector
│   ├── transaction/            # TransactionStatusModal, PaymentHistoryTable
│   ├── dashboard/              # StatsCard, EscrowTable, FilterTabs, RecentActivity
│   └── shared/                 # Button, Card, Modal, LoadingState, EmptyState, ErrorMessage
│
├── lib/
│   ├── stellar/
│   │   ├── contract-client.ts  # All contract interaction functions (mock in Part 2)
│   │   ├── wallet.ts           # Freighter wallet utilities
│   │   └── network.ts          # Network configs and token registry
│   └── utils.ts                # cn() and other utilities
│
├── hooks/
│   ├── useWallet.ts            # Wallet connection state
│   ├── useEscrows.ts           # Fetch and filter escrow lists
│   ├── useEscrowDetails.ts     # Single escrow + milestones
│   └── useTransaction.ts       # Transaction execution wrapper
│
└── types/
    ├── escrow.ts               # Escrow, EscrowSummary, Token, etc.
    ├── milestone.ts            # Milestone, MilestoneStatus, etc.
    └── transaction.ts          # Transaction, TransactionState, etc.
```

## Pages

### Landing (`/`)
Public landing page explaining the platform with CTAs to create or browse escrows.

### Create Escrow (`/create`)
Maintainers fill out:
- Contributor wallet address
- Token/asset selection
- Total amount
- Milestone list with per-milestone amounts
- Optional deadline

### Browse Escrows (`/escrows`)
Public list of all escrows. Filter by status. Cards link to detail pages.

### Escrow Detail (`/escrows/[id]`)
- Summary card (amounts, parties, progress)
- Milestone timeline (contributor can submit, maintainer can approve)
- Payment history table
- Action panel (approve, release, cancel)
- Contract details sidebar

### Maintainer Dashboard (`/dashboard`)
Wallet-gated. Shows escrows created by the connected wallet with stats and quick-action table.

### Contributor Dashboard (`/my-work`)
Wallet-gated. Shows escrows where the connected wallet is the contributor. Highlights next pending milestone.

## Wallet Integration

The app uses [Freighter](https://freighter.app) exclusively (Part 2). Multi-wallet support can be added in Part 3.

```ts
import { useWallet } from "@/hooks/useWallet";

const { wallet, connect, disconnect, isConnected } = useWallet();
```

## Contract Client (Part 2 Mock)

`lib/stellar/contract-client.ts` currently returns **mock data** to allow frontend development without a live contract. In Part 3, each function will be replaced with real Soroban SDK calls.

```ts
import { createEscrow, getEscrowDetails } from "@/lib/stellar/contract-client";
```

Functions available:
- `createEscrow(params, network)`
- `depositFunds(contractAddress, amount, network)`
- `submitMilestone(contractAddress, milestoneId, proof, network)`
- `approveMilestone(contractAddress, milestoneId, network)`
- `releasePayment(contractAddress, milestoneId, network)`
- `cancelEscrow(contractAddress, network)`
- `refundRemainingFunds(contractAddress, network)`
- `getEscrowDetails(contractAddress, network)`
- `getMilestones(contractAddress, network)`
- `getEscrowsByMaintainer(address, network)`
- `getEscrowsByContributor(address, network)`
- `getAllEscrows(network)`
- `getEscrowStats(network)`
- `getPaymentHistory(contractAddress, network)`

## Design System

The UI uses a **deep space dark** aesthetic:

- **Primary**: Electric blue (`stellar-*`)
- **Accent**: Amber/gold (`gold-*`)
- **Success**: Emerald (`emerald-*`)
- **Background**: Near-black space (`space-*`)
- **Surfaces**: Glassmorphic cards (`surface`, `surface-raised`)
- **Display font**: Bricolage Grotesque
- **Body font**: DM Sans
- **Mono font**: JetBrains Mono (addresses, hashes, amounts)

All tokens are defined in `tailwind.config.ts`.

## Build

```bash
npm run build    # Production build
npm run start    # Run production build
npm run lint     # ESLint
```

## Contributing

See the root [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

Frontend-specific contribution opportunities are labeled [`frontend`](https://github.com/your-org/stellar-milestone-escrow/issues?q=label%3Afrontend) on GitHub.

Good first issues:
- Add loading skeleton to escrow detail page
- Improve mobile layout for MilestoneTimeline
- Add empty state illustrations
- Add transaction hash copy button
- Improve form validation error messages
