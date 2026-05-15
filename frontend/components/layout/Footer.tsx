import React from "react";
import Link from "next/link";
import { Zap, Github, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-space-900/60 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-stellar-600/20 border border-stellar-500/30">
                <Zap size={14} className="text-stellar-400" fill="currentColor" />
              </div>
              <span className="font-display font-bold text-ink text-sm">
                Milestone<span className="text-stellar-400">Escrow</span>
              </span>
            </div>
            <p className="text-ink-faint text-xs leading-relaxed">
              Open-source milestone-based escrow on Stellar/Soroban. Trust in code.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h4 className="text-ink-muted text-xs font-semibold uppercase tracking-widest">
              Platform
            </h4>
            <ul className="space-y-2">
              {[
                { href: "/create", label: "Create Escrow" },
                { href: "/escrows", label: "Browse Escrows" },
                { href: "/dashboard", label: "Dashboard" },
                { href: "/my-work", label: "My Work" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-ink-faint hover:text-ink text-sm transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-3">
            <h4 className="text-ink-muted text-xs font-semibold uppercase tracking-widest">
              Resources
            </h4>
            <ul className="space-y-2">
              {[
                {
                  href: "https://github.com/stellar-milestone-escrow",
                  label: "GitHub",
                  icon: Github,
                },
                {
                  href: "https://soroban.stellar.org",
                  label: "Soroban Docs",
                  icon: ExternalLink,
                },
                {
                  href: "https://stellar.expert/explorer/testnet",
                  label: "Testnet Explorer",
                  icon: ExternalLink,
                },
              ].map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-ink-faint hover:text-ink text-sm transition-colors"
                  >
                    <Icon size={12} />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-ink-faint text-xs">
            Built on{" "}
            <a
              href="https://stellar.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stellar-400 hover:text-stellar-300"
            >
              Stellar
            </a>{" "}
            — Open Source, MIT License
          </p>
          <p className="text-ink-faint text-xs">Testnet — Not for mainnet use yet</p>
        </div>
      </div>
    </footer>
  );
}
