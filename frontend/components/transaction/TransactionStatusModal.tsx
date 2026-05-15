"use client";

import React from "react";
import { CheckCircle2, XCircle, Loader2, ExternalLink, Hash } from "lucide-react";
import { TransactionState } from "@/types/transaction";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/shared/Button";
import { getExplorerTxUrl } from "@/lib/stellar/network";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
//  TransactionStatusModal
// ─────────────────────────────────────────────

interface TransactionStatusModalProps {
  txState: TransactionState;
  onClose: () => void;
}

export function TransactionStatusModal({
  txState,
  onClose,
}: TransactionStatusModalProps) {
  const isOpen =
    txState.status === "pending" ||
    txState.status === "success" ||
    txState.status === "error";

  return (
    <Modal
      isOpen={isOpen}
      onClose={txState.status !== "pending" ? onClose : () => {}}
      size="sm"
      hideClose={txState.status === "pending"}
    >
      <div className="flex flex-col items-center gap-5 py-4 text-center">
        {/* Icon */}
        <div
          className={cn(
            "flex items-center justify-center w-16 h-16 rounded-2xl",
            txState.status === "pending" &&
              "bg-stellar-500/10 border border-stellar-500/25",
            txState.status === "success" &&
              "bg-emerald-500/10 border border-emerald-500/25",
            txState.status === "error" && "bg-rose-500/10 border border-rose-500/25"
          )}
        >
          {txState.status === "pending" && (
            <Loader2 size={28} className="text-stellar-400 animate-spin" />
          )}
          {txState.status === "success" && (
            <CheckCircle2 size={28} className="text-emerald-400" />
          )}
          {txState.status === "error" && (
            <XCircle size={28} className="text-rose-400" />
          )}
        </div>

        {/* Text */}
        <div className="space-y-1.5">
          <h3 className="font-display font-semibold text-ink text-lg">
            {txState.status === "pending" && (txState.label || "Processing…")}
            {txState.status === "success" && "Transaction Confirmed"}
            {txState.status === "error" && "Transaction Failed"}
          </h3>
          <p className="text-ink-muted text-sm max-w-xs">
            {txState.status === "pending" &&
              "Please wait while your transaction is being submitted to Stellar…"}
            {txState.status === "success" &&
              "Your transaction was successfully confirmed on the Stellar network."}
            {txState.status === "error" &&
              (txState.error || "Something went wrong. Please try again.")}
          </p>
        </div>

        {/* TX hash */}
        {txState.status === "success" && txState.hash && (
          <TransactionHashLink hash={txState.hash} />
        )}

        {/* Action */}
        {txState.status !== "pending" && (
          <Button
            size="sm"
            variant={txState.status === "error" ? "secondary" : "primary"}
            onClick={onClose}
            fullWidth
          >
            {txState.status === "error" ? "Dismiss" : "Done"}
          </Button>
        )}
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
//  TransactionHashLink
// ─────────────────────────────────────────────

interface TransactionHashLinkProps {
  hash: string;
  network?: "testnet" | "mainnet" | "futurenet";
  className?: string;
  short?: boolean;
}

export function TransactionHashLink({
  hash,
  network = "testnet",
  className,
  short = true,
}: TransactionHashLinkProps) {
  const url = getExplorerTxUrl(hash, network);
  const display = short ? `${hash.slice(0, 8)}…${hash.slice(-8)}` : hash;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg",
        "bg-surface-overlay border border-surface-border",
        "text-xs font-mono text-ink-muted hover:text-stellar-400 hover:border-stellar-500/30",
        "transition-all",
        className
      )}
    >
      <Hash size={11} />
      {display}
      <ExternalLink size={10} />
    </a>
  );
}
