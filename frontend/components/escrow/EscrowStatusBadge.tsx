"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { EscrowStatus } from "@/types/escrow";
import { CheckCircle2, Clock, XCircle, AlertCircle, Hourglass } from "lucide-react";

// ─────────────────────────────────────────────
//  EscrowStatusBadge
// ─────────────────────────────────────────────

const STATUS_CONFIG: Record<
  EscrowStatus,
  { label: string; icon: React.ElementType; styles: string; dot: string }
> = {
  Active: {
    label: "Active",
    icon: Clock,
    styles: "bg-stellar-500/10 border-stellar-500/25 text-stellar-300",
    dot: "bg-stellar-400",
  },
  Completed: {
    label: "Completed",
    icon: CheckCircle2,
    styles: "bg-emerald-500/10 border-emerald-500/25 text-emerald-400",
    dot: "bg-emerald-400",
  },
  Cancelled: {
    label: "Cancelled",
    icon: XCircle,
    styles: "bg-rose-500/10 border-rose-500/25 text-rose-400",
    dot: "bg-rose-400",
  },
  Pending: {
    label: "Pending",
    icon: Hourglass,
    styles: "bg-surface-overlay border-surface-border text-ink-muted",
    dot: "bg-ink-faint",
  },
  Expired: {
    label: "Expired",
    icon: AlertCircle,
    styles: "bg-amber-500/10 border-amber-500/25 text-amber-400",
    dot: "bg-amber-400",
  },
};

interface EscrowStatusBadgeProps {
  status: EscrowStatus;
  showIcon?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function EscrowStatusBadge({
  status,
  showIcon,
  size = "sm",
  className,
}: EscrowStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        config.styles,
        className
      )}
    >
      {showIcon ? (
        <Icon size={size === "sm" ? 11 : 13} />
      ) : (
        <div className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
      )}
      {config.label}
    </div>
  );
}

// ─────────────────────────────────────────────
//  EscrowProgressBar
// ─────────────────────────────────────────────

interface EscrowProgressBarProps {
  progress: number; // 0–100
  completedMilestones: number;
  totalMilestones: number;
  showLabel?: boolean;
  className?: string;
}

export function EscrowProgressBar({
  progress,
  completedMilestones,
  totalMilestones,
  showLabel = true,
  className,
}: EscrowProgressBarProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-ink-faint">Progress</span>
          <span className="text-ink-muted font-medium">
            {completedMilestones}/{totalMilestones} milestones
          </span>
        </div>
      )}
      <div className="relative h-1.5 w-full bg-surface-overlay rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-stellar-600 to-stellar-400 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
        {/* Shine */}
        <div
          className="absolute left-0 top-0 h-full w-8 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full"
          style={{ left: `${progress - 4}%`, opacity: progress > 0 ? 1 : 0 }}
        />
      </div>
    </div>
  );
}
