"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Briefcase,
  Wallet,
  CheckCircle2,
  Clock,
  DollarSign,
  ArrowRight,
  TrendingUp,
  ListChecks,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/layout/PageContainer";
import { DashboardLayout, DashboardGrid, DashboardSection } from "@/components/layout/DashboardLayout";
import { EscrowCard } from "@/components/escrow/EscrowCard";
import { EscrowStatusBadge } from "@/components/escrow/EscrowStatusBadge";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { LoadingState, SkeletonCard, EmptyState, ErrorMessage } from "@/components/shared/LoadingState";
import { Card, CardHeader } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { useWallet } from "@/hooks/useWallet";
import { useEscrows } from "@/hooks/useEscrows";
import { formatTokenAmount } from "@/types/escrow";
import { MilestoneStatus } from "@/types/milestone";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
//  Quick-action card for next pending milestone
// ─────────────────────────────────────────────

function NextActionCard({
  escrowId,
  escrowTitle,
  milestoneTitle,
  milestoneIndex,
  amount,
  tokenSymbol,
}: {
  escrowId: string;
  escrowTitle: string;
  milestoneTitle: string;
  milestoneIndex: number;
  amount: bigint;
  tokenSymbol: string;
}) {
  return (
    <Link href={`/escrows/${escrowId}`} className="block group">
      <div className="relative overflow-hidden rounded-2xl border border-stellar-500/30 bg-gradient-to-br from-stellar-900/40 to-surface p-5 transition-all duration-200 hover:border-stellar-400/50 hover:shadow-stellar">
        {/* Glow blob */}
        <div className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-stellar-500/10 blur-2xl" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-stellar-400 uppercase tracking-wider">
              Next Action
            </p>
            <p className="text-sm font-semibold text-ink-100 truncate">
              {escrowTitle}
            </p>
            <p className="text-xs text-ink-400">
              Milestone {milestoneIndex + 1}: {milestoneTitle}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-bold font-mono text-gold-400">
              {formatTokenAmount(amount, 7)} {tokenSymbol}
            </p>
            <ArrowRight
              size={16}
              className="ml-auto mt-1 text-stellar-400 transition-transform group-hover:translate-x-1"
            />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-surface-border/50">
          <p className="text-xs text-ink-faint">
            Submit proof of work to unlock this payment
          </p>
        </div>
      </div>
    </Link>
  );
}

// ─────────────────────────────────────────────
//  Earnings summary sidebar card
// ─────────────────────────────────────────────

function EarningsSummary({
  earned,
  pending,
  tokenSymbol,
}: {
  earned: bigint;
  pending: bigint;
  tokenSymbol: string;
}) {
  return (
    <Card glowVariant="blue">
      <CardHeader title="Earnings Summary" icon={<DollarSign size={16} />} />
      <div className="mt-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-sm text-ink-muted">Released</span>
          </div>
          <span className="font-mono text-sm font-semibold text-emerald-400">
            {formatTokenAmount(earned, 7)} {tokenSymbol}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gold-400" />
            <span className="text-sm text-ink-muted">Pending approval</span>
          </div>
          <span className="font-mono text-sm font-semibold text-gold-400">
            {formatTokenAmount(pending, 7)} {tokenSymbol}
          </span>
        </div>
        <div className="pt-3 border-t border-surface-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-ink-100">Total</span>
            <span className="font-mono text-base font-bold text-ink-100">
              {formatTokenAmount(earned + pending, 7)} {tokenSymbol}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────
//  Wallet gate
// ─────────────────────────────────────────────

function WalletGate({ onConnect }: { onConnect: () => void }) {
  return (
    <PageContainer>
      <div className="flex flex-col items-center justify-center py-24 text-center gap-6 max-w-md mx-auto">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-surface border border-surface-border">
          <Briefcase size={24} className="text-ink-faint" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display font-bold text-ink text-xl">
            Your Work Dashboard
          </h2>
          <p className="text-ink-muted text-sm">
            Connect your Freighter wallet to see escrows where you're the
            contributor, track milestone progress, and submit your work.
          </p>
        </div>
        <Button
          onClick={onConnect}
          leftIcon={<Wallet size={16} />}
          size="lg"
        >
          Connect Freighter
        </Button>
        <p className="text-ink-faint text-xs">
          Don&apos;t have Freighter?{" "}
          <a
            href="https://freighter.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stellar-400 hover:underline"
          >
            Install it here
          </a>
        </p>
      </div>
    </PageContainer>
  );
}

// ─────────────────────────────────────────────
//  Main page
// ─────────────────────────────────────────────

export default function MyWorkPage() {
  const { wallet, connect, isConnected } = useWallet();

  // Always fetch contributor escrows
  const { escrows, isLoading, error, refetch } = useEscrows(wallet?.address);

  // Filter to only escrows where the wallet is the contributor
  const myEscrows = useMemo(() => {
    if (!wallet?.address) return [];
    return escrows.filter(
      (e) => e.contributor.toLowerCase() === wallet.address.toLowerCase()
    );
  }, [escrows, wallet?.address]);

  // Compute stats
  const stats = useMemo(() => {
    const active = myEscrows.filter((e) => e.status === "active").length;
    const completed = myEscrows.filter((e) => e.status === "completed").length;
    const totalEarned = myEscrows.reduce(
      (sum, e) => sum + e.releasedAmount,
      BigInt(0)
    );
    const totalLocked = myEscrows.reduce((sum, e) => {
      const locked = e.totalAmount - e.releasedAmount;
      return sum + (locked > BigInt(0) ? locked : BigInt(0));
    }, BigInt(0));
    return { active, completed, totalEarned, totalLocked };
  }, [myEscrows]);

  // Gather "next action" escrows (active with pending milestones)
  const nextActions = useMemo(() => {
    return myEscrows
      .filter((e) => e.status === "active")
      .slice(0, 3);
  }, [myEscrows]);

  if (!isConnected) {
    return <WalletGate onConnect={connect} />;
  }

  const tokenSymbol =
    myEscrows.length > 0 ? myEscrows[0].token.symbol : "XLM";

  const sidebar = (
    <div className="space-y-6">
      {/* Earnings summary */}
      <EarningsSummary
        earned={stats.totalEarned}
        pending={BigInt(0)}
        tokenSymbol={tokenSymbol}
      />

      {/* Quick tips */}
      <Card>
        <CardHeader
          title="How to get paid"
          icon={<ListChecks size={16} />}
        />
        <ol className="mt-4 space-y-3">
          {[
            "Open an escrow assigned to you",
            "Find the current active milestone",
            "Submit a proof link or hash",
            "Wait for the maintainer to approve",
            "The maintainer releases your payment",
          ].map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex-none flex items-center justify-center w-5 h-5 rounded-full bg-stellar-900 border border-stellar-700 text-xs font-bold text-stellar-400 mt-0.5">
                {i + 1}
              </span>
              <span className="text-sm text-ink-muted">{step}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );

  return (
    <PageContainer>
      <PageHeader
        title="My Work"
        description="Escrows where you're the contributor. Submit milestones and track your payments."
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={refetch}
            leftIcon={<TrendingUp size={14} />}
          >
            Refresh
          </Button>
        }
      />

      <DashboardLayout sidebar={sidebar}>
        <div className="space-y-10">
          {/* Stats */}
          <DashboardGrid cols={2}>
            <StatsCard
              title="Active Escrows"
              value={stats.active}
              icon={<Clock size={18} />}
              color="blue"
            />
            <StatsCard
              title="Completed"
              value={stats.completed}
              icon={<CheckCircle2 size={18} />}
              color="green"
            />
            <StatsCard
              title="Total Earned"
              value={`${formatTokenAmount(stats.totalEarned, 7)} ${tokenSymbol}`}
              icon={<DollarSign size={18} />}
              color="gold"
            />
            <StatsCard
              title="Funds Locked"
              value={`${formatTokenAmount(stats.totalLocked, 7)} ${tokenSymbol}`}
              icon={<Briefcase size={18} />}
              color="purple"
            />
          </DashboardGrid>

          {/* Loading / error */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[0, 1, 2, 3].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : error ? (
            <ErrorMessage
              title="Failed to load escrows"
              message={error}
              onRetry={refetch}
            />
          ) : myEscrows.length === 0 ? (
            /* Empty state */
            <EmptyState
              icon={<Briefcase size={24} className="text-ink-faint" />}
              title="No escrows assigned to you"
              description="When a project owner creates an escrow and assigns your wallet address as the contributor, it will appear here."
              action={
                <Link href="/escrows">
                  <Button variant="secondary" size="sm">
                    Browse all escrows
                  </Button>
                </Link>
              }
            />
          ) : (
            <>
              {/* Next actions */}
              {nextActions.length > 0 && (
                <DashboardSection
                  title="Action required"
                  description="Active milestones waiting for your submission."
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {nextActions.map((escrow) => (
                      <NextActionCard
                        key={escrow.id}
                        escrowId={escrow.id}
                        escrowTitle={escrow.title}
                        milestoneTitle={`Milestone ${escrow.completedMilestones + 1}`}
                        milestoneIndex={escrow.completedMilestones}
                        amount={
                          escrow.totalAmount /
                          BigInt(Math.max(escrow.totalMilestones, 1))
                        }
                        tokenSymbol={escrow.token.symbol}
                      />
                    ))}
                  </div>
                </DashboardSection>
              )}

              {/* All assigned escrows */}
              <DashboardSection
                title="All assigned escrows"
                description={`${myEscrows.length} escrow${myEscrows.length !== 1 ? "s" : ""} assigned to your wallet.`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {myEscrows.map((escrow) => (
                    <EscrowCard
                      key={escrow.id}
                      escrow={escrow}
                      currentAddress={wallet?.address}
                    />
                  ))}
                </div>
              </DashboardSection>
            </>
          )}
        </div>
      </DashboardLayout>
    </PageContainer>
  );
}
