"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft, RefreshCw } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { EscrowSummaryCard } from "@/components/escrow/EscrowSummaryCard";
import { EscrowActionPanel } from "@/components/escrow/EscrowActionPanel";
import { MilestoneTimeline } from "@/components/milestone/MilestoneTimeline";
import { PaymentHistoryTable } from "@/components/transaction/PaymentHistoryTable";
import { LoadingState, SkeletonCard, ErrorMessage } from "@/components/shared/LoadingState";
import { Card, CardHeader } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { WalletAddressBadge } from "@/components/wallet/WalletAddressBadge";
import { useEscrowDetails } from "@/hooks/useEscrowDetails";
import { useWallet } from "@/hooks/useWallet";
import { getEscrowRole } from "@/types/escrow";

interface Props {
  params: { id: string };
}

export default function EscrowDetailPage({ params }: Props) {
  const { wallet } = useWallet();
  const { escrow, milestones, paymentHistory, isLoading, error, refetch, activeIndex, progress } =
    useEscrowDetails(params.id);

  const role = escrow && wallet ? getEscrowRole(escrow, wallet.address) : "observer";

  return (
    <PageContainer>
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          href="/escrows"
          className="inline-flex items-center gap-1.5 text-sm text-ink-faint hover:text-ink transition-colors"
        >
          <ChevronLeft size={14} />
          All Escrows
        </Link>
        <Button
          size="sm"
          variant="ghost"
          onClick={refetch}
          leftIcon={<RefreshCw size={13} />}
        >
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <SkeletonCard className="h-48" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
            <SkeletonCard />
          </div>
        </div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : !escrow ? (
        <ErrorMessage
          title="Escrow not found"
          message={`No escrow found with ID "${params.id}"`}
        />
      ) : (
        <div className="space-y-5">
          {/* Summary card */}
          <EscrowSummaryCard escrow={escrow} progress={progress} />

          {/* Main layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left: Milestones */}
            <div className="lg:col-span-2 space-y-5">
              <Card>
                <CardHeader
                  title="Milestones"
                  subtitle={`${milestones.filter((m) => m.status === "Paid").length} of ${milestones.length} completed`}
                />
                {milestones.length === 0 ? (
                  <p className="text-ink-faint text-sm py-4">No milestones defined.</p>
                ) : (
                  <MilestoneTimeline
                    milestones={milestones}
                    tokenSymbol={escrow.token.symbol}
                    tokenDecimals={escrow.token.decimals}
                    activeIndex={activeIndex}
                    role={role === "observer" ? "observer" : role}
                    onSubmit={refetch}
                  />
                )}
              </Card>

              {/* Payment history */}
              <PaymentHistoryTable
                transactions={paymentHistory}
                tokenSymbol={escrow.token.symbol}
                tokenDecimals={escrow.token.decimals}
              />
            </div>

            {/* Right: Sidebar */}
            <div className="space-y-5">
              {/* Action panel */}
              <EscrowActionPanel
                escrow={escrow}
                role={role}
                onActionComplete={refetch}
              />

              {/* Contract details */}
              <Card>
                <CardHeader title="Contract Details" />
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-faint text-xs">Contract</span>
                    <WalletAddressBadge
                      address={escrow.contractAddress}
                      showCopy
                      showExplorer
                      truncate
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-faint text-xs">Maintainer</span>
                    <WalletAddressBadge
                      address={escrow.maintainer}
                      showCopy
                      showExplorer
                      truncate
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-faint text-xs">Contributor</span>
                    <WalletAddressBadge
                      address={escrow.contributor}
                      showCopy
                      showExplorer
                      truncate
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-surface-border">
                    <span className="text-ink-faint text-xs">Token</span>
                    <span className="text-ink text-xs font-medium">{escrow.token.symbol}</span>
                  </div>
                </div>
              </Card>

              {/* Role indicator */}
              {role !== "observer" && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-stellar-500/5 border border-stellar-500/20 text-stellar-300 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-stellar-400 animate-pulse-slow" />
                  You are the <strong className="capitalize">{role}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
