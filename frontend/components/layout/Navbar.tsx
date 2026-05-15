"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Zap, LayoutDashboard, PlusCircle, Briefcase, List } from "lucide-react";
import { ConnectWalletButton } from "@/components/wallet/ConnectWalletButton";
import { NetworkBadge } from "@/components/wallet/NetworkBadge";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/escrows", label: "All Escrows", icon: List },
  { href: "/create", label: "Create Escrow", icon: PlusCircle },
  { href: "/my-work", label: "My Work", icon: Briefcase },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-surface-border bg-space-900/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-stellar-600/20 border border-stellar-500/30 group-hover:bg-stellar-600/30 transition-colors">
              <Zap size={16} className="text-stellar-400" fill="currentColor" />
            </div>
            <span className="font-display font-bold text-ink text-base tracking-tight hidden sm:block">
              Milestone<span className="text-stellar-400">Escrow</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                    active
                      ? "bg-stellar-500/15 text-stellar-300 border border-stellar-500/20"
                      : "text-ink-muted hover:text-ink hover:bg-surface-raised"
                  )}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-2 shrink-0">
            <NetworkBadge />
            <ConnectWalletButton />
          </div>
        </div>
      </div>
    </header>
  );
}
