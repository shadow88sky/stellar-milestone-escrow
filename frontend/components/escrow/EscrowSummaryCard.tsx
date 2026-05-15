"use client";

import React from "react";
import { format } from "date-fns";
import { Calendar, DollarSign, Target, TrendingUp, Lock } from "lucide-react";
import { Escrow, formatTokenAmount } from "@/types/escrow";
import { EscrowStatusBadge, EscrowProgressBar } from "./EscrowStatusBadge";
import { WalletAddressBadge } from "@/components/wallet/WalletAddressBadge";
import { Card } from "@/components/shared/Card";
import { MilestoneStatus } from "@/types/milestone";

interface EscrowSummaryCardProps {
  escrow: Escrow;
  progress: number;
}

export function EscrowSummaryCard({ escrow, progress }: EscrowSummaryCardProps) {
  const paid = escrow.milestones.filter((m) => m.status === MilestoneStatus.Paid).length;
  const locked = formatTokenAmount(
    escrow.depositedAmount - escrow.releasedAmount,
    escrow.token.decimals
  );
  const released = formatTokenAmount(escrow.releasedAmount, escrow.token.decimals);
  const total = formatTokenAmount(escrow.totalAmount, escrow.token.decimals);

  const stats = [
    {
      icon: DollarSign,
      label: "Total Value",
      value: `${total} ${escrow.token.symbol}`,
      valueClass: "text-gold-400",
    },
    {
      icon: Lock,
      label: "Locked",
      value: `${locked} ${escrow.token.symbol}`,
      valueClass: "text-stellar-400",
    },
    {
      icon: TrendingUp,
      label: "Released",
      value: `${released} ${escrow.token.symbol}`,
      valueClass: "text-emerald-400",
    },
    {
      icon: Target,
      label: "Milestones",
      value: `${paid} / ${escrow.milestones.length}`,
      valueClass: "text-ink",
    },
  ];

  return (
    <Card className="relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-glow-blue opacity-30 pointer-events-none" />

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0">
          <h1 className="font-display font-bold text-ink text-xl sm:text-2xl leading-tight">
            {escrow.title}
          </h1>
          {escrow.description && (
            <p className="text-ink-muted text-sm mt-1.5 leading-relaxed">
              {escrow.description}
            </p>
          )}
        </div>
        <EscrowStatusBadge status={escrow.status} showIcon size="md" />
      </div>

      {/* Parties */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 p-3 bg-surface-overlay rounded-xl border border-surface-border">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint text-xs font-medium">Maintainer</span>
          <WalletAddressBadge
            address={escrow.maintainer}
            showCopy
            showExplorer
            truncate
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint text-xs font-medium">Contributor</span>
          <WalletAddressBadge
            address={escrow.contributor}
            showCopy
            showExplorer
            truncate
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {stats.map(({ icon: Icon, label, value, valueClass }) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 p-3 bg-surface-overlay rounded-xl border border-surface-border"
          >
            <div className="flex items-center gap-1.5 text-ink-faint mb-1">
              <Icon size={12} />
              <span className="text-xs">{label}</span>
            </div>
            <span className={`font-display font-semibold text-sm ${valueClass}`}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Progress */}
      <EscrowProgressBar
        progress={progress}
        completedMilestones={paid}
        totalMilestones={escrow.milestones.length}
        className="mb-4"
      />

      {/* Footer */}
      <div className="flex items-center justify-between gap-4 text-xs text-ink-faint pt-3 border-t border-surface-border">
        <span>
          Created {format(new Date(escrow.createdAt), "MMM d, yyyy")}
        </span>
        {escrow.deadline && (
          <div className="flex items-center gap-1.5">
            <Calendar size={11} />
            Deadline: {format(new Date(escrow.deadline), "MMM d, yyyy")}
          </div>
        )}
      </div>
    </Card>
  );
}
