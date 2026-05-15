import React from "react";
import Link from "next/link";
import {
  Zap,
  ShieldCheck,
  GitBranch,
  ArrowRight,
  Lock,
  CheckCircle2,
  DollarSign,
  Users,
  Code2,
  Star,
} from "lucide-react";

const FEATURES = [
  {
    icon: Lock,
    title: "Funds Locked On-Chain",
    description:
      "All project funds are deposited into a Soroban smart contract. No counterparty risk — the code enforces every rule.",
    accent: "blue",
  },
  {
    icon: GitBranch,
    title: "Milestone-by-Milestone",
    description:
      "Break large projects into clear deliverables. Contributors get paid as each milestone is submitted, reviewed, and approved.",
    accent: "gold",
  },
  {
    icon: ShieldCheck,
    title: "Non-Custodial & Auditable",
    description:
      "No admin keys, no hidden control. Every action — deposit, approval, payment — is logged as an on-chain event.",
    accent: "emerald",
  },
  {
    icon: Users,
    title: "Maintainer & Contributor Roles",
    description:
      "Project owners approve work and release payments. Contributors submit proof and track their earnings — all from one dashboard.",
    accent: "blue",
  },
  {
    icon: CheckCircle2,
    title: "Safe Cancellation",
    description:
      "If a project is cancelled, paid milestones are never clawed back. Remaining funds return to the maintainer automatically.",
    accent: "gold",
  },
  {
    icon: Code2,
    title: "Fully Open Source",
    description:
      "Contracts in Rust, frontend in Next.js. Contribute, fork, or deploy your own instance. Built for the Stellar community.",
    accent: "emerald",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Create an Escrow",
    description: "Define milestones, amounts, and assign a contributor wallet address.",
  },
  {
    number: "02",
    title: "Deposit Funds",
    description: "Lock the total project value into the smart contract with one transaction.",
  },
  {
    number: "03",
    title: "Work & Submit",
    description: "The contributor completes milestones and submits proof-of-work links.",
  },
  {
    number: "04",
    title: "Approve & Pay",
    description: "The maintainer reviews, approves, and releases payment instantly.",
  },
];

const accentMap = {
  blue: {
    icon: "bg-stellar-500/10 border-stellar-500/20 text-stellar-400",
    dot: "bg-stellar-500",
  },
  gold: {
    icon: "bg-gold-500/10 border-gold-500/20 text-gold-400",
    dot: "bg-gold-500",
  },
  emerald: {
    icon: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    dot: "bg-emerald-500",
  },
};

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* ── Hero ── */}
      <section className="relative min-h-[85vh] flex items-center">
        {/* Background mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-space-900 via-space-800 to-space-900" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-stellar-500/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-gold-500/5 rounded-full blur-[80px] pointer-events-none" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-stellar-500/10 border border-stellar-500/20 text-stellar-300 text-sm font-medium mb-8">
              <div className="w-1.5 h-1.5 rounded-full bg-stellar-400 animate-pulse" />
              Built on Stellar / Soroban · Testnet Live
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-ink leading-tight mb-6 text-balance">
              Milestone-based
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-stellar-400 to-stellar-300">
                Escrow on Stellar
              </span>
            </h1>

            <p className="text-ink-muted text-lg sm:text-xl leading-relaxed mb-8 max-w-2xl">
              Lock project funds in a Soroban smart contract. Define milestones. 
              Contributors get paid as work gets done — no trust required.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-stellar-600 hover:bg-stellar-500 text-white font-semibold text-base border border-stellar-500/50 hover:border-stellar-400/60 shadow-glow-blue/30 hover:shadow-glow-blue/50 transition-all duration-150 active:scale-[0.98]"
              >
                <Zap size={16} fill="currentColor" />
                Create Escrow
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/escrows"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-surface border border-surface-border hover:border-surface-border-bright text-ink font-semibold text-base transition-all duration-150 hover:bg-surface-raised"
              >
                Browse Escrows
              </Link>
            </div>

            {/* Mini stats */}
            <div className="flex items-center gap-6 mt-10 pt-8 border-t border-surface-border">
              {[
                { value: "Open Source", label: "MIT License" },
                { value: "Soroban", label: "Smart Contracts" },
                { value: "XLM / USDC", label: "Supported Tokens" },
              ].map(({ value, label }) => (
                <div key={label} className="min-w-0">
                  <p className="font-display font-bold text-ink text-base">{value}</p>
                  <p className="text-ink-faint text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 border-t border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink mb-3">
              How it works
            </h2>
            <p className="text-ink-muted text-base max-w-xl mx-auto">
              Four simple steps from project kickoff to final payment.
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Connector line (desktop) */}
            <div className="absolute top-8 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-surface-border to-transparent hidden lg:block pointer-events-none" />

            {STEPS.map(({ number, title, description }) => (
              <div key={number} className="relative flex flex-col gap-4">
                <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-surface border border-surface-border shadow-card">
                  <span className="font-display font-bold text-stellar-400 text-lg">
                    {number}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-ink text-base mb-1.5">
                    {title}
                  </h3>
                  <p className="text-ink-muted text-sm leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 border-t border-surface-border bg-surface/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink mb-3">
              Built for trust
            </h2>
            <p className="text-ink-muted text-base max-w-xl mx-auto">
              Every feature is designed to protect both maintainers and contributors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, description, accent }) => {
              const styles = accentMap[accent as keyof typeof accentMap];
              return (
                <div
                  key={title}
                  className="p-5 bg-surface border border-surface-border rounded-2xl hover:border-surface-border-bright transition-all group shadow-card"
                >
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-xl border mb-4 ${styles.icon}`}
                  >
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display font-semibold text-ink text-base mb-2">
                    {title}
                  </h3>
                  <p className="text-ink-muted text-sm leading-relaxed">{description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 border-t border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className="text-gold-400" fill="currentColor" />
              ))}
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink mb-4 text-balance">
              Ready to ship with confidence?
            </h2>
            <p className="text-ink-muted text-base mb-8">
              Create your first escrow in minutes. No sign-up. Just connect your Freighter wallet and go.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-stellar-600 hover:bg-stellar-500 text-white font-semibold text-base border border-stellar-500/50 transition-all duration-150 active:scale-[0.98]"
              >
                <Zap size={16} fill="currentColor" />
                Get Started Free
              </Link>
              <a
                href="https://github.com/stellar-milestone-escrow"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-xl border border-surface-border hover:border-surface-border-bright text-ink-muted hover:text-ink text-base transition-all"
              >
                <Code2 size={16} />
                View on GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
