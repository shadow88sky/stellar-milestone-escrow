"use client";

import React from "react";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";
import { Calendar, ChevronRight, Users } from "lucide-react";
import { EscrowSummary, formatTokenAmount } from "@/types/escrow";
import { EscrowStatusBadge, EscrowProgressBar } from "./EscrowStatusBadge";
import { WalletAddressBadge } from "@/components/wallet/WalletAddressBadge";
import { cn } from "@/lib/utils";

interface EscrowCardProps {
  escrow: EscrowSummary;
  role?: "maintainer" | "contributor" | "observer";
  className?: string;
}

export function EscrowCard({ escrow, role, className }: EscrowCardProps) {
  const progress =
    escrow.totalMilestones > 0
      ? Math.round((escrow.completedMilestones / escrow.totalMilestones) * 100)
      : 0;

  const timeAgo = formatDistanceToNow(new Date(escrow.createdAt), {
    addSuffix: true,
  });

  const deadlineStr = escrow.deadline
    ? format(new Date(escrow.deadline), "MMM d, yyyy")
    : null;

  const isNearDeadline =
    escrow.deadline &&
    escrow.status === "Active" &&
    escrow.deadline - Date.now() < 7 * 86400000;

  return (
    <Link
      href={`/escrows/${escrow.id}`}
      className={cn(
        "group block bg-surface border border-surface-border rounded-2xl p-5 transition-all duration-200",
        "hover:border-surface-border-bright hover:shadow-card-hover hover:-translate-y-0.5",
        "shadow-card shadow-inner-glow",
        className
      )}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="font-display font-semibold text-ink text-base leading-tight truncate group-hover:text-stellar-300 transition-colors">
            {escrow.title}
          </h3>
          <p className="text-ink-faint text-xs mt-0.5">{timeAgo}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <EscrowStatusBadge status={escrow.status} />
          <ChevronRight
            size={14}
            className="text-ink-faint group-hover:text-ink-muted transition-colors"
          />
        </div>
      </div>

      {/* Amount */}
      <div className="flex items-baseline gap-1.5 mb-3">
        <span className="font-display font-bold text-gold-400 text-lg leading-none">
          {formatTokenAmount(escrow.totalAmount, escrow.token.decimals)}
        </span>
        <span className="text-ink-faint text-sm">{escrow.token.symbol}</span>
        {role && (
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-surface-overlay border border-surface-border text-ink-muted capitalize">
            {role}
          </span>
        )}
      </div>

      {/* Progress */}
      <EscrowProgressBar
        progress={progress}
        completedMilestones={escrow.completedMilestones}
        totalMilestones={escrow.totalMilestones}
        className="mb-3"
      />

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-surface-border">
        <div className="flex items-center gap-2 min-w-0">
          <Users size={12} className="text-ink-faint shrink-0" />
          <WalletAddressBadge
            address={escrow.contributor}
            label="by"
            truncate
            showCopy={false}
            className="text-xs"
          />
        </div>
        {deadlineStr && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs",
              isNearDeadline ? "text-amber-400" : "text-ink-faint"
            )}
          >
            <Calendar size={11} />
            {deadlineStr}
          </div>
        )}
      </div>
    </Link>
  );
}
