"use client";

import React from "react";
import { format } from "date-fns";
import { ExternalLink, Hash } from "lucide-react";
import { Milestone, MilestoneStatus, MILESTONE_STATUS_CONFIG } from "@/types/milestone";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
//  MilestoneStatusBadge
// ─────────────────────────────────────────────

interface MilestoneStatusBadgeProps {
  status: MilestoneStatus;
  size?: "sm" | "md";
  className?: string;
}

export function MilestoneStatusBadge({
  status,
  size = "sm",
  className,
}: MilestoneStatusBadgeProps) {
  const config = MILESTONE_STATUS_CONFIG[status];
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        config.bgColor,
        config.borderColor,
        config.color,
        className
      )}
    >
      <div className={cn("w-1.5 h-1.5 rounded-full", config.dotColor)} />
      {config.label}
    </div>
  );
}

// ─────────────────────────────────────────────
//  MilestoneCard
// ─────────────────────────────────────────────

interface MilestoneCardProps {
  milestone: Milestone;
  index: number;
  tokenSymbol: string;
  tokenDecimals: number;
  isActive?: boolean;
  className?: string;
}

export function MilestoneCard({
  milestone,
  index,
  tokenSymbol,
  tokenDecimals,
  isActive,
  className,
}: MilestoneCardProps) {
  const amount = (Number(milestone.amount) / 10 ** tokenDecimals).toFixed(2);
  const isPaid = milestone.status === MilestoneStatus.Paid;

  return (
    <div
      className={cn(
        "relative p-4 rounded-xl border transition-all duration-200",
        isPaid
          ? "bg-emerald-500/5 border-emerald-500/20"
          : isActive
          ? "bg-stellar-500/5 border-stellar-500/25"
          : "bg-surface-raised border-surface-border",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Step number */}
          <div
            className={cn(
              "flex items-center justify-center w-6 h-6 rounded-full text-xs font-mono font-bold shrink-0 border",
              isPaid
                ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                : isActive
                ? "bg-stellar-500/20 border-stellar-500/30 text-stellar-400"
                : "bg-surface-overlay border-surface-border text-ink-faint"
            )}
          >
            {index + 1}
          </div>
          <div className="min-w-0">
            <h4 className="font-medium text-ink text-sm truncate">{milestone.title}</h4>
            {milestone.description && (
              <p className="text-ink-faint text-xs mt-0.5 line-clamp-2">
                {milestone.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-sm font-semibold text-gold-400">
            {amount} {tokenSymbol}
          </span>
          <MilestoneStatusBadge status={milestone.status} />
        </div>
      </div>

      {/* Proof link */}
      {milestone.proofLink && (
        <a
          href={milestone.proofLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 mt-2 text-xs text-stellar-400 hover:text-stellar-300 transition-colors"
        >
          <ExternalLink size={11} />
          View proof of work
        </a>
      )}

      {/* Timestamps */}
      <div className="flex items-center gap-3 mt-2 text-xs text-ink-faint">
        {milestone.submittedAt && (
          <span>Submitted {format(new Date(milestone.submittedAt), "MMM d")}</span>
        )}
        {milestone.paidAt && (
          <span className="text-emerald-400/70">
            Paid {format(new Date(milestone.paidAt), "MMM d")}
          </span>
        )}
        {milestone.txHash && (
          <a
            href={`https://stellar.expert/explorer/testnet/tx/${milestone.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-stellar-400 transition-colors"
          >
            <Hash size={10} />
            {milestone.txHash.slice(0, 8)}…
          </a>
        )}
      </div>
    </div>
  );
}
