#!/usr/bin/env bash
# scripts/test-integration.sh
# ─────────────────────────────────────────────────────────────────────────────
#  Run a full end-to-end lifecycle test against a live Stellar testnet.
#  Uses the Stellar CLI to invoke the deployed contract.
#
#  Prerequisites:
#    - Contract deployed: NEXT_PUBLIC_ESCROW_CONTRACT_ID set in .env.local
#    - Two funded identities: alice (maintainer) and bob (contributor)
#
#  Usage:
#    ./scripts/test-integration.sh [testnet]
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

NETWORK="${1:-testnet}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$ROOT_DIR/frontend/.env.local"

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass(){ echo -e "${GREEN}✓${NC} $*"; }
fail(){ echo -e "${RED}✗${NC} $*"; exit 1; }
log() { echo -e "${BLUE}»${NC} $*"; }
section(){ echo ""; echo -e "${YELLOW}── $* ──${NC}"; }

# ─────────────────────────────────────────────
#  Load contract ID
# ─────────────────────────────────────────────

if [[ -f "$ENV_FILE" ]]; then
  CONTRACT_ID=$(grep "NEXT_PUBLIC_ESCROW_CONTRACT_ID" "$ENV_FILE" | cut -d= -f2)
fi
CONTRACT_ID="${CONTRACT_ID:-${NEXT_PUBLIC_ESCROW_CONTRACT_ID:-}}"

[[ -n "$CONTRACT_ID" ]] || fail "CONTRACT_ID not set. Run ./scripts/deploy.sh first."

# ─────────────────────────────────────────────
#  Ensure test identities exist
# ─────────────────────────────────────────────

section "Setting up identities"

setup_identity() {
  local name="$1"
  if ! stellar keys ls 2>/dev/null | grep -q "^$name"; then
    log "Creating identity: $name"
    stellar keys generate "$name" --network "$NETWORK"
    local addr
    addr=$(stellar keys address "$name")
    log "Funding $name ($addr) via Friendbot..."
    curl -s "https://friendbot.stellar.org?addr=$addr" > /dev/null
    sleep 2
  fi
  stellar keys address "$name"
}

ALICE=$(setup_identity "alice")
BOB=$(setup_identity "bob")

pass "Alice (maintainer): $ALICE"
pass "Bob (contributor):  $BOB"

# ─────────────────────────────────────────────
#  Helper: invoke contract
# ─────────────────────────────────────────────

invoke() {
  local signer="$1"; shift
  stellar contract invoke \
    --id "$CONTRACT_ID" \
    --source "$signer" \
    --network "$NETWORK" \
    -- "$@"
}

invoke_view() {
  stellar contract invoke \
    --id "$CONTRACT_ID" \
    --source alice \
    --network "$NETWORK" \
    -- "$@" 2>/dev/null || echo "null"
}

# ─────────────────────────────────────────────
#  Deploy a fresh contract for this test run
# ─────────────────────────────────────────────

section "Deploying fresh test contract"

WASM_PATH="$ROOT_DIR/contract/target/wasm32-unknown-unknown/release/stellar_milestone_escrow.wasm"
[[ -f "$WASM_PATH" ]] || {
  log "Building contract..."
  cd "$ROOT_DIR/contract"
  cargo build --target wasm32-unknown-unknown --release --quiet
}

TEST_CONTRACT=$(stellar contract deploy \
  --wasm "$WASM_PATH" \
  --source alice \
  --network "$NETWORK" 2>&1 | tail -1)

pass "Test contract: $TEST_CONTRACT"
CONTRACT_ID="$TEST_CONTRACT"

# ─────────────────────────────────────────────
#  Initialize
# ─────────────────────────────────────────────

section "1. Initialize escrow"

invoke alice initialize \
  --maintainer "$ALICE" \
  --contributor "$BOB" \
  --token native \
  --title "Integration Test Escrow" \
  --description "Full lifecycle test" \
  --deadline null \
  --milestones '[{"title":"Design","description":"UI","amount":"100000000"},{"title":"Build","description":"Code","amount":"200000000"}]'

STATE=$(invoke_view get_state)
echo "$STATE" | grep -q "Pending" && pass "State is Pending" || fail "Expected Pending state"

# ─────────────────────────────────────────────
#  Deposit
# ─────────────────────────────────────────────

section "2. Deposit funds"

invoke alice deposit

STATE=$(invoke_view get_state)
echo "$STATE" | grep -q "Active" && pass "State is Active" || fail "Expected Active state"

# ─────────────────────────────────────────────
#  Submit milestone 0
# ─────────────────────────────────────────────

section "3. Submit milestone 0 (Bob)"

invoke bob submit_milestone \
  --milestone_id 0 \
  --proof "https://github.com/pr/123"

M0=$(invoke_view get_milestone --milestone_id 0)
echo "$M0" | grep -q "Submitted" && pass "Milestone 0 is Submitted" || fail "Expected Submitted"

# ─────────────────────────────────────────────
#  Approve milestone 0
# ─────────────────────────────────────────────

section "4. Approve milestone 0 (Alice)"

invoke alice approve_milestone --milestone_id 0

M0=$(invoke_view get_milestone --milestone_id 0)
echo "$M0" | grep -q "Approved" && pass "Milestone 0 is Approved" || fail "Expected Approved"

# ─────────────────────────────────────────────
#  Release payment 0
# ─────────────────────────────────────────────

section "5. Release payment (Alice)"

invoke alice release_payment --milestone_id 0

M0=$(invoke_view get_milestone --milestone_id 0)
echo "$M0" | grep -q "Paid" && pass "Milestone 0 is Paid" || fail "Expected Paid"

STATE=$(invoke_view get_state)
echo "$STATE" | grep -q "Active" && pass "Escrow still Active (1 milestone left)" || fail "Wrong state"

# ─────────────────────────────────────────────
#  Complete milestone 1
# ─────────────────────────────────────────────

section "6. Complete milestone 1"

invoke bob submit_milestone --milestone_id 1 --proof "https://github.com/pr/456"
invoke alice approve_milestone --milestone_id 1
invoke alice release_payment --milestone_id 1

STATE=$(invoke_view get_state)
echo "$STATE" | grep -q "Completed" && pass "Escrow is Completed" || fail "Expected Completed"

# ─────────────────────────────────────────────
#  Summary
# ─────────────────────────────────────────────

echo ""
echo "────────────────────────────────────────────────"
pass "All integration tests passed!"
echo "  Contract: $CONTRACT_ID"
echo "  Network:  $NETWORK"
echo "────────────────────────────────────────────────"
echo ""
