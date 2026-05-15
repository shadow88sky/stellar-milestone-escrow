"use client";

import React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  DollarSign,
  Activity,
  CheckCircle2,
  Clock,
  PlusCircle,
  Wallet,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/layout/PageContainer";
import { StatsCard, FilterTabs, EscrowTable, RecentActivity } from "@/components/dashboard/StatsCard";
import { LoadingState, SkeletonCard, ErrorMessage } from "@/components/shared/LoadingState";
import { Card, CardHeader } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { useEscrows, EscrowFilter } from "@/hooks/useEscrows";
import { useWallet } from "@/hooks/useWallet";
import { formatTokenAmount } from "@/types/escrow";

export default function DashboardPage() {
  const { wallet, connect, isConnected } = useWallet();
  const { escrows, isLoading, error, filter, setFilter, refetch } = useEscrows(
    wallet?.address
  );

  if (!isConnected) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-surface border border-surface-border">
            <Wallet size={24} className="text-ink-faint" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display font-bold text-ink text-xl">
              Connect your wallet
            </h2>
            <p className="text-ink-muted text-sm max-w-xs">
              Connect your Freighter wallet to see your escrows and manage your projects.
            </p>
          </div>
          <Button onClick={connect} leftIcon={<Wallet size={16} />} size="lg">
            Connect Freighter
          </Button>
          <p className="text-ink-faint text-xs">
            Don't have Freighter?{" "}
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

  // Compute stats from loaded escrows
  const activeEscrows = escrows.filter((e) => e.status === "Active");
  const totalValueLocked = escrows.reduce(
    (acc, e) => acc + (e.totalAmount - e.releasedAmount),
    0n
  );
  const totalReleased = escrows.reduce((acc, e) => acc + e.releasedAmount, 0n);
  const completedEscrows = escrows.filter((e) => e.status === "Completed");

  const tabs = [
    { id: "all" as EscrowFilter, label: "All", count: escrows.length },
    { id: "maintainer" as EscrowFilter, label: "Maintained", count: undefined },
    { id: "contributor" as EscrowFilter, label: "Contributing", count: undefined },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back — ${wallet!.address.slice(0, 6)}…${wallet!.address.slice(-4)}`}
        action={
          <Link href="/create">
            <Button leftIcon={<PlusCircle size={16} />}>New Escrow</Button>
          </Link>
        }
      />

      {isLoading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
          <SkeletonCard className="h-48" />
        </div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : (
        <div className="space-y-5">
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              icon={Activity}
              label="Active Escrows"
              value={activeEscrows.length.toString()}
              sub="Currently running"
              accent="blue"
            />
            <StatsCard
              icon={DollarSign}
              label="Value Locked"
              value={`${formatTokenAmount(totalValueLocked, 7)} XLM`}
              sub="Across all active"
              accent="gold"
            />
            <StatsCard
              icon={CheckCircle2}
              label="Released"
              value={`${formatTokenAmount(totalReleased, 7)} XLM`}
              sub="Total paid out"
              accent="emerald"
            />
            <StatsCard
              icon={Clock}
              label="Completed"
              value={completedEscrows.length.toString()}
              sub="Fully finished"
              accent="default"
            />
          </div>

          {/* Main table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader
                  title="Escrows"
                  action={
                    <FilterTabs
                      tabs={tabs}
                      active={filter}
                      onChange={(id) => setFilter(id as EscrowFilter)}
                    />
                  }
                />
                <EscrowTable escrows={escrows} />
              </Card>
            </div>

            {/* Recent Activity */}
            <div>
              <Card>
                <CardHeader title="Recent Activity" />
                <RecentActivity escrows={escrows} />
              </Card>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
