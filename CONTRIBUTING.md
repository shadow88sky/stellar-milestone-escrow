# Contributing

Thank you for your interest in contributing to Stellar Milestone Escrow!

## Getting started

1. Fork and clone the repo
2. Run `./scripts/setup.sh` to install all dependencies
3. Create a feature branch: `git checkout -b feat/my-feature`
4. Make your changes
5. Run tests (see below)
6. Open a PR against `main`

## Development workflow

```bash
# Contract changes
cd contract
cargo test              # Unit tests
cargo clippy            # Lints
cargo fmt               # Format

# Frontend changes
cd frontend
npm run dev             # Dev server
npx tsc --noEmit        # Type check
npm run lint            # ESLint
npm run build           # Production build check

# Integration tests (requires deployed contract)
./scripts/test-integration.sh testnet
```

## Code style

**Rust:** follow standard Rustfmt rules. Run `cargo fmt` before committing.

**TypeScript:** ESLint + TypeScript strict mode. No `any` types without a comment explaining why.

**Commits:** use [Conventional Commits](https://www.conventionalcommits.org):
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `test:` tests
- `refactor:` code cleanup
- `chore:` build/tooling

## Pull request guidelines

- One feature or fix per PR
- Include tests for new contract functions
- Update README sections if you add/change API surface
- CI must pass before merge (contract tests + frontend build + typecheck)

## Contract changes

Any change to `contract/src/lib.rs` that modifies the public API (function signatures, storage layout, error codes) is a **breaking change** and must:

1. Bump the contract version in `Cargo.toml`
2. Update [contract/README.md](contract/README.md)
3. Update the TypeScript types and contract client accordingly
4. Add a migration note in the PR description

## Reporting security vulnerabilities

Please do **not** open a public issue for security vulnerabilities. Email [security@your-org.com] instead.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
