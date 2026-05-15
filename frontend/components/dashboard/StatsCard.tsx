"use client";

import React from "react";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { TrendingUp, LucideIcon, ArrowUpRight } from "lucide-react";
import { EscrowSummary, EscrowStats, formatTokenAmount } from "@/types/escrow";
import { EscrowStatusBadge, EscrowProgressBar } from "@/components/escrow/EscrowStatusBadge";
import { WalletAddressBadge } from "@/components/wallet/WalletAddressBadge";
import { Card } from "@/components/shared/Card";
import { EmptyState } from "@/components/shared/LoadingState";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
//  StatsCard
// ─────────────────────────────────────────────

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  accent?: "blue" | "gold" | "emerald" | "default";
  trend?: { value: string; positive: boolean };
}

const accentStyles = {
  blue: { icon: "bg-stellar-500/10 border-stellar-500/20 text-stellar-400", value: "text-stellar-300" },
  gold: { icon: "bg-gold-500/10 border-gold-500/20 text-gold-400", value: "text-gold-400" },
  emerald: { icon: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400", value: "text-emerald-400" },
  default: { icon: "bg-surface-overlay border-surface-border text-ink-muted", value: "text-ink" },
};

export function StatsCard({ icon: Icon, label, value, sub, accent = "default", trend }: StatsCardProps) {
  const styles = accentStyles[accent];
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-ink-faint text-xs font-medium uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className={cn("font-display font-bold text-2xl leading-none", styles.value)}>
            {value}
          </p>
          {sub && <p className="text-ink-faint text-xs mt-1.5">{sub}</p>}
          {trend && (
            <div
              className={cn(
                "inline-flex items-center gap-1 mt-2 text-xs font-medium",
                trend.positive ? "text-emerald-400" : "text-rose-400"
              )}
            >
              <TrendingUp size={11} />
              {trend.value}
            </div>
          )}
        </div>
        <div
          className={cn(
            "flex items-center justify-center w-10 h-10 rounded-xl border shrink-0",
            styles.icon
          )}
        >
          <Icon size={18} />
        </div>
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────
//  FilterTabs
// ─────────────────────────────────────────────

interface FilterTab {
  id: string;
  label: string;
  count?: number;
}

interface FilterTabsProps {
  tabs: FilterTab[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}

export function FilterTabs({ tabs, active, onChange, className }: FilterTabsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 p-1 bg-surface-raised border border-surface-border rounded-xl w-fit",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
            active === tab.id
              ? "bg-surface border border-surface-border text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={cn(
                "text-xs px-1.5 py-0.5 rounded-full",
                active === tab.id
                  ? "bg-stellar-500/20 text-stellar-300"
                  : "bg-surface-overlay text-ink-faint"
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
//  EscrowTable
// ─────────────────────────────────────────────

interface EscrowTableProps {
  escrows: EscrowSummary[];
  emptyMessage?: string;
}

export function EscrowTable({ escrows, emptyMessage }: EscrowTableProps) {
  if (escrows.length === 0) {
    return (
      <EmptyState
        title="No escrows found"
        description={emptyMessage || "No escrows match the current filter."}
        className="py-12"
      />
    );
  }

  return (
    <div className="overflow-x-auto -mx-5">
      <table className="w-full">
        <thead>
          <tr className="border-y border-surface-border">
            <th className="text-left text-xs font-medium text-ink-faint px-5 py-2.5 w-full">
              Escrow
            </th>
            <th className="text-left text-xs font-medium text-ink-faint px-3 py-2.5 hidden sm:table-cell">
              Status
            </th>
            <th className="text-right text-xs font-medium text-ink-faint px-3 py-2.5 hidden md:table-cell">
              Value
            </th>
            <th className="text-left text-xs font-medium text-ink-faint px-3 py-2.5 hidden lg:table-cell">
              Progress
            </th>
            <th className="text-left text-xs font-medium text-ink-faint px-5 py-2.5 hidden md:table-cell">
              Created
            </th>
            <th className="px-5 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border">
          {escrows.map((e) => {
            const progress =
              e.totalMilestones > 0
                ? Math.round((e.completedMilestones / e.totalMilestones) * 100)
                : 0;
            return (
              <tr key={e.id} className="group hover:bg-surface-raised transition-colors">
                <td className="px-5 py-3.5">
                  <div className="min-w-0">
                    <Link
                      href={`/escrows/${e.id}`}
                      className="text-sm font-medium text-ink group-hover:text-stellar-300 transition-colors truncate block max-w-xs"
                    >
                      {e.title}
                    </Link>
                    <WalletAddressBadge
                      address={e.contributor}
                      label="by"
                      truncate
                      showCopy={false}
                      className="mt-0.5"
                    />
                  </div>
                </td>
                <td className="px-3 py-3.5 hidden sm:table-cell">
                  <EscrowStatusBadge status={e.status} />
                </td>
                <td className="px-3 py-3.5 text-right hidden md:table-cell">
                  <span className="font-mono text-sm font-semibold text-gold-400">
                    {formatTokenAmount(e.totalAmount, e.token.decimals)} {e.token.symbol}
                  </span>
                </td>
                <td className="px-3 py-3.5 hidden lg:table-cell w-40">
                  <EscrowProgressBar
                    progress={progress}
                    completedMilestones={e.completedMilestones}
                    totalMilestones={e.totalMilestones}
                    showLabel={false}
                  />
                  <span className="text-xs text-ink-faint mt-1 block">
                    {e.completedMilestones}/{e.totalMilestones}
                  </span>
                </td>
                <td className="px-3 py-3.5 hidden md:table-cell">
                  <span className="text-xs text-ink-faint">
                    {format(new Date(e.createdAt), "MMM d, yyyy")}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <Link
                    href={`/escrows/${e.id}`}
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-ink-faint hover:text-ink hover:bg-surface-overlay transition-all"
                  >
                    <ArrowUpRight size={14} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─────────────────────────────────────────────
//  RecentActivity
// ─────────────────────────────────────────────

interface RecentActivityProps {
  escrows: EscrowSummary[];
}

export function RecentActivity({ escrows }: RecentActivityProps) {
  const sorted = [...escrows].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  return (
    <div className="space-y-2">
      {sorted.length === 0 ? (
        <p className="text-ink-faint text-sm py-4 text-center">No recent activity</p>
      ) : (
        sorted.map((e) => (
          <Link
            key={e.id}
            href={`/escrows/${e.id}`}
            className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-surface-raised transition-colors group"
          >
            <div className="min-w-0">
              <p className="text-sm text-ink font-medium truncate group-hover:text-stellar-300 transition-colors">
                {e.title}
              </p>
              <p className="text-xs text-ink-faint">
                {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}
              </p>
            </div>
            <EscrowStatusBadge status={e.status} />
          </Link>
        ))
      )}
    </div>
  );
}
