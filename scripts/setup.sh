#!/usr/bin/env bash
# scripts/setup.sh
# ─────────────────────────────────────────────────────────────────────────────
#  One-time dev environment setup for stellar-milestone-escrow.
#  Installs CLI tools, Rust targets, and npm deps.
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()    { echo -e "${BLUE}[setup]${NC} $*"; }
success(){ echo -e "${GREEN}[setup]${NC} $*"; }
warn()   { echo -e "${YELLOW}[setup]${NC} $*"; }

echo ""
echo "  ★ Stellar Milestone Escrow — Dev Setup"
echo "  ────────────────────────────────────────"
echo ""

# ─────────────────────────────────────────────
#  Rust + wasm target
# ─────────────────────────────────────────────

if ! command -v cargo &>/dev/null; then
  log "Installing Rust..."
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
  source "$HOME/.cargo/env"
else
  success "Rust already installed: $(cargo --version)"
fi

if ! rustup target list --installed | grep -q "wasm32-unknown-unknown"; then
  log "Adding wasm32-unknown-unknown target..."
  rustup target add wasm32-unknown-unknown
else
  success "wasm32-unknown-unknown target already installed"
fi

# ─────────────────────────────────────────────
#  Stellar CLI
# ─────────────────────────────────────────────

if ! command -v stellar &>/dev/null; then
  log "Installing Stellar CLI..."
  cargo install --locked stellar-cli --features opt
else
  success "Stellar CLI already installed: $(stellar --version 2>&1 | head -1)"
fi

# ─────────────────────────────────────────────
#  Node.js dependencies
# ─────────────────────────────────────────────

if ! command -v node &>/dev/null; then
  warn "Node.js not found. Install from https://nodejs.org (v18+)"
else
  success "Node.js: $(node --version)"

  log "Installing frontend dependencies..."
  cd "$ROOT_DIR/frontend"
  npm install
  success "Frontend dependencies installed"
fi

# ─────────────────────────────────────────────
#  Freighter wallet
# ─────────────────────────────────────────────

echo ""
warn "Manual step: Install the Freighter browser extension"
warn "→ https://freighter.app"
warn "→ Switch to Testnet in Freighter settings"
warn ""

# ─────────────────────────────────────────────
#  Create testnet identity
# ─────────────────────────────────────────────

if command -v stellar &>/dev/null; then
  if ! stellar keys ls 2>/dev/null | grep -q "^alice"; then
    log "Creating 'alice' testnet identity..."
    stellar keys generate alice --network testnet
    ALICE_ADDR=$(stellar keys address alice)
    success "Alice: $ALICE_ADDR"

    log "Funding alice via Friendbot..."
    curl -s "https://friendbot.stellar.org?addr=$ALICE_ADDR" > /dev/null && success "Funded!" || warn "Friendbot failed — fund manually"
  else
    success "Identity 'alice' already exists"
  fi
fi

# ─────────────────────────────────────────────
#  .env.local
# ─────────────────────────────────────────────

if [[ ! -f "$ROOT_DIR/frontend/.env.local" ]]; then
  cp "$ROOT_DIR/frontend/.env.example" "$ROOT_DIR/frontend/.env.local"
  success "Created frontend/.env.local from .env.example"
else
  success "frontend/.env.local already exists"
fi

# ─────────────────────────────────────────────
#  Summary
# ─────────────────────────────────────────────

echo ""
echo "────────────────────────────────────────────────"
success "Setup complete!"
echo ""
echo "  Next steps:"
echo "    1. Deploy the contract:  ./scripts/deploy.sh testnet"
echo "    2. Start the frontend:   cd frontend && npm run dev"
echo "    3. Open http://localhost:3000"
echo "────────────────────────────────────────────────"
echo ""
