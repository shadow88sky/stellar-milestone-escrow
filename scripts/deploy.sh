#!/usr/bin/env bash
# scripts/deploy.sh
# ─────────────────────────────────────────────────────────────────────────────
#  Deploy the stellar-milestone-escrow Soroban contract to a Stellar network.
#
#  Usage:
#    ./scripts/deploy.sh [testnet|mainnet|futurenet]
#
#  Requirements:
#    - stellar CLI (https://developers.stellar.org/docs/tools/stellar-cli)
#    - Rust + wasm32-unknown-unknown target
#    - STELLAR_SECRET_KEY env var set (or --source flag)
#
#  After deployment, updates frontend/.env.local with NEXT_PUBLIC_ESCROW_CONTRACT_ID
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

NETWORK="${1:-testnet}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
CONTRACT_DIR="$ROOT_DIR/contract"
FRONTEND_ENV="$ROOT_DIR/frontend/.env.local"
WASM_PATH="$CONTRACT_DIR/target/wasm32-unknown-unknown/release/stellar_milestone_escrow.wasm"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()    { echo -e "${BLUE}[deploy]${NC} $*"; }
success(){ echo -e "${GREEN}[deploy]${NC} $*"; }
warn()   { echo -e "${YELLOW}[deploy]${NC} $*"; }
error()  { echo -e "${RED}[deploy]${NC} $*" >&2; exit 1; }

# ─────────────────────────────────────────────
#  Validate network
# ─────────────────────────────────────────────

case "$NETWORK" in
  testnet|mainnet|futurenet)
    log "Target network: $NETWORK"
    ;;
  *)
    error "Unknown network '$NETWORK'. Use: testnet | mainnet | futurenet"
    ;;
esac

if [[ "$NETWORK" == "mainnet" ]]; then
  warn "⚠️  You are deploying to MAINNET. This will use real XLM."
  read -rp "Are you sure? [y/N] " confirm
  [[ "$confirm" =~ ^[Yy]$ ]] || { log "Aborted."; exit 0; }
fi

# ─────────────────────────────────────────────
#  Check dependencies
# ─────────────────────────────────────────────

command -v stellar >/dev/null 2>&1 || error "stellar CLI not found. Install: https://developers.stellar.org/docs/tools/stellar-cli"
command -v cargo >/dev/null 2>&1 || error "cargo not found. Install Rust: https://rustup.rs"

# Ensure wasm target is installed
if ! rustup target list --installed | grep -q "wasm32-unknown-unknown"; then
  log "Installing wasm32-unknown-unknown target..."
  rustup target add wasm32-unknown-unknown
fi

# ─────────────────────────────────────────────
#  Build contract
# ─────────────────────────────────────────────

log "Building contract..."
cd "$CONTRACT_DIR"
cargo build --target wasm32-unknown-unknown --release 2>&1 | tail -5

[[ -f "$WASM_PATH" ]] || error "WASM not found at $WASM_PATH"
WASM_SIZE=$(wc -c < "$WASM_PATH")
success "Built: $(basename "$WASM_PATH") (${WASM_SIZE} bytes)"

# ─────────────────────────────────────────────
#  Determine source account
# ─────────────────────────────────────────────

SOURCE_FLAG=""
if [[ -n "${STELLAR_SECRET_KEY:-}" ]]; then
  SOURCE_FLAG="--source $STELLAR_SECRET_KEY"
elif [[ -n "${STELLAR_ACCOUNT:-}" ]]; then
  SOURCE_FLAG="--source $STELLAR_ACCOUNT"
else
  warn "STELLAR_SECRET_KEY not set — using default 'alice' identity if configured"
  SOURCE_FLAG="--source alice"
fi

# ─────────────────────────────────────────────
#  Deploy contract
# ─────────────────────────────────────────────

log "Deploying to $NETWORK..."

CONTRACT_ID=$(stellar contract deploy \
  --wasm "$WASM_PATH" \
  $SOURCE_FLAG \
  --network "$NETWORK" 2>&1 | tail -1)

if [[ -z "$CONTRACT_ID" ]] || [[ "$CONTRACT_ID" == *"error"* ]]; then
  error "Deployment failed. Output: $CONTRACT_ID"
fi

success "Deployed contract ID: $CONTRACT_ID"

# ─────────────────────────────────────────────
#  Update frontend .env.local
# ─────────────────────────────────────────────

if [[ -f "$FRONTEND_ENV" ]]; then
  # Update existing line
  if grep -q "NEXT_PUBLIC_ESCROW_CONTRACT_ID" "$FRONTEND_ENV"; then
    sed -i.bak "s|NEXT_PUBLIC_ESCROW_CONTRACT_ID=.*|NEXT_PUBLIC_ESCROW_CONTRACT_ID=$CONTRACT_ID|" "$FRONTEND_ENV"
    rm -f "$FRONTEND_ENV.bak"
  else
    echo "NEXT_PUBLIC_ESCROW_CONTRACT_ID=$CONTRACT_ID" >> "$FRONTEND_ENV"
  fi
  # Update network
  sed -i.bak "s|NEXT_PUBLIC_STELLAR_NETWORK=.*|NEXT_PUBLIC_STELLAR_NETWORK=$NETWORK|" "$FRONTEND_ENV" || true
  rm -f "$FRONTEND_ENV.bak"
else
  # Create .env.local from .env.example
  if [[ -f "$ROOT_DIR/frontend/.env.example" ]]; then
    cp "$ROOT_DIR/frontend/.env.example" "$FRONTEND_ENV"
  fi
  cat >> "$FRONTEND_ENV" << EOF
NEXT_PUBLIC_ESCROW_CONTRACT_ID=$CONTRACT_ID
NEXT_PUBLIC_STELLAR_NETWORK=$NETWORK
EOF
fi

success "Updated $FRONTEND_ENV"

# ─────────────────────────────────────────────
#  Print summary
# ─────────────────────────────────────────────

EXPLORER_URL=""
case "$NETWORK" in
  testnet)   EXPLORER_URL="https://testnet.stellarchain.io/contract/$CONTRACT_ID" ;;
  mainnet)   EXPLORER_URL="https://stellarchain.io/contract/$CONTRACT_ID" ;;
  futurenet) EXPLORER_URL="https://futurenet.stellarchain.io/contract/$CONTRACT_ID" ;;
esac

echo ""
echo "────────────────────────────────────────────────"
success "Deployment complete!"
echo "  Network:     $NETWORK"
echo "  Contract ID: $CONTRACT_ID"
[[ -n "$EXPLORER_URL" ]] && echo "  Explorer:    $EXPLORER_URL"
echo ""
echo "  Next steps:"
echo "    1. cd frontend && npm run dev"
echo "    2. Connect Freighter wallet"
echo "    3. Create your first escrow at /create"
echo "────────────────────────────────────────────────"
