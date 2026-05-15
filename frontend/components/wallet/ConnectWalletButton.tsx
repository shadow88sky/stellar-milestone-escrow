"use client";

import React from "react";
import { Wallet, ChevronDown, LogOut, Copy, ExternalLink } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { shortenAddress } from "@/lib/stellar/wallet";
import { getExplorerAccountUrl } from "@/lib/stellar/network";
import { cn } from "@/lib/utils";
import { Button } from "@/components/shared/Button";
import toast from "react-hot-toast";

export function ConnectWalletButton() {
  const { wallet, isConnected, isConnecting, isFreighterAvailable, connect, disconnect } =
    useWallet();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const copyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      toast.success("Address copied!");
    }
    setMenuOpen(false);
  };

  if (!isFreighterAvailable) {
    return (
      <a
        href="https://freighter.app"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 h-9 px-3 rounded-xl text-sm font-medium text-amber-400 bg-amber-500/10 border border-amber-500/25 hover:border-amber-500/50 transition-all"
      >
        <Wallet size={14} />
        <span className="hidden sm:inline">Install Freighter</span>
      </a>
    );
  }

  if (!isConnected) {
    return (
      <Button
        size="sm"
        onClick={connect}
        isLoading={isConnecting}
        leftIcon={<Wallet size={14} />}
      >
        Connect Wallet
      </Button>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setMenuOpen((o) => !o)}
        className={cn(
          "flex items-center gap-2 h-9 pl-2.5 pr-2 rounded-xl text-sm font-medium transition-all",
          "bg-stellar-500/10 border border-stellar-500/25 hover:border-stellar-500/50 text-stellar-300",
          menuOpen && "border-stellar-500/50 bg-stellar-500/15"
        )}
      >
        <div className="w-5 h-5 rounded-full bg-stellar-600/40 border border-stellar-500/30 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-stellar-400" />
        </div>
        <span className="hidden sm:inline font-mono text-xs">
          {shortenAddress(wallet!.address, 4)}
        </span>
        <ChevronDown
          size={14}
          className={cn("transition-transform", menuOpen && "rotate-180")}
        />
      </button>

      {menuOpen && (
        <div className="absolute right-0 mt-1.5 w-52 bg-surface border border-surface-border rounded-xl shadow-xl shadow-black/30 overflow-hidden z-50 animate-slide-up">
          {/* Address display */}
          <div className="px-3 py-2.5 border-b border-surface-border">
            <p className="text-ink-faint text-xs mb-1">Connected wallet</p>
            <p className="font-mono text-xs text-ink truncate">{wallet!.address}</p>
          </div>

          <div className="p-1">
            <button
              onClick={copyAddress}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-ink-muted hover:text-ink hover:bg-surface-raised transition-colors text-left"
            >
              <Copy size={14} />
              Copy address
            </button>
            <a
              href={getExplorerAccountUrl(wallet!.address)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-ink-muted hover:text-ink hover:bg-surface-raised transition-colors"
            >
              <ExternalLink size={14} />
              View on Explorer
            </a>
            <button
              onClick={() => { disconnect(); setMenuOpen(false); }}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors text-left"
            >
              <LogOut size={14} />
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
