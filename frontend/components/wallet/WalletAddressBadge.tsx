"use client";

import React from "react";
import { Copy, ExternalLink } from "lucide-react";
import { shortenAddress } from "@/lib/stellar/wallet";
import { getExplorerAccountUrl, NetworkType } from "@/lib/stellar/network";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

// ─────────────────────────────────────────────
//  WalletAddressBadge
// ─────────────────────────────────────────────

interface WalletAddressBadgeProps {
  address: string;
  label?: string;
  showCopy?: boolean;
  showExplorer?: boolean;
  network?: NetworkType;
  className?: string;
  truncate?: boolean;
}

export function WalletAddressBadge({
  address,
  label,
  showCopy = true,
  showExplorer,
  network = "testnet",
  className,
  truncate = true,
}: WalletAddressBadgeProps) {
  const copy = () => {
    navigator.clipboard.writeText(address);
    toast.success("Address copied!");
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {label && (
        <span className="text-ink-faint text-xs shrink-0">{label}</span>
      )}
      <div className="flex items-center gap-1.5 min-w-0">
        <span className={cn("font-mono text-xs text-ink-muted", truncate && "truncate")}>
          {truncate ? shortenAddress(address, 6) : address}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {showCopy && (
            <button
              onClick={copy}
              className="p-0.5 text-ink-faint hover:text-ink transition-colors rounded"
              title="Copy address"
            >
              <Copy size={11} />
            </button>
          )}
          {showExplorer && (
            <a
              href={getExplorerAccountUrl(address, network)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-0.5 text-ink-faint hover:text-stellar-400 transition-colors rounded"
              title="View on explorer"
            >
              <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  NetworkBadge
// ─────────────────────────────────────────────

interface NetworkBadgeProps {
  network?: NetworkType;
  className?: string;
}

const NETWORK_STYLES: Record<NetworkType, { dot: string; badge: string; label: string }> = {
  testnet: {
    dot: "bg-amber-400",
    badge: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    label: "Testnet",
  },
  mainnet: {
    dot: "bg-emerald-400",
    badge: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    label: "Mainnet",
  },
  futurenet: {
    dot: "bg-stellar-400",
    badge: "bg-stellar-500/10 border-stellar-500/20 text-stellar-400",
    label: "Futurenet",
  },
};

export function NetworkBadge({ network = "testnet", className }: NetworkBadgeProps) {
  const styles = NETWORK_STYLES[network];
  return (
    <div
      className={cn(
        "hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium",
        styles.badge,
        className
      )}
    >
      <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse-slow", styles.dot)} />
      {styles.label}
    </div>
  );
}
