"use client";

import React from "react";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { PageContainer, PageHeader } from "@/components/layout/PageContainer";
import { EscrowCard } from "@/components/escrow/EscrowCard";
import { FilterTabs } from "@/components/dashboard/FilterTabs";
import { LoadingState, SkeletonCard, ErrorMessage } from "@/components/shared/LoadingState";
import { Button } from "@/components/shared/Button";
import { useEscrows, EscrowFilter } from "@/hooks/useEscrows";
import { useWallet } from "@/hooks/useWallet";
import { getEscrowRole } from "@/types/escrow";

export default function EscrowsPage() {
  const { wallet } = useWallet();
  const { escrows, isLoading, error, filter, setFilter, refetch } = useEscrows(
    wallet?.address
  );

  const tabs = [
    { id: "all" as EscrowFilter, label: "All Escrows", count: escrows.length },
    { id: "maintainer" as EscrowFilter, label: "Maintained", count: undefined },
    { id: "contributor" as EscrowFilter, label: "Contributing", count: undefined },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Escrows"
        subtitle="Browse all escrows or filter to see yours."
        action={
          <Link href="/create">
            <Button leftIcon={<PlusCircle size={16} />}>New Escrow</Button>
          </Link>
        }
      />

      {/* Filters */}
      {wallet && (
        <FilterTabs
          tabs={tabs}
          active={filter}
          onChange={(id) => setFilter(id as EscrowFilter)}
          className="mb-6"
        />
      )}

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : escrows.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-ink-muted text-base mb-4">No escrows found.</p>
          <Link href="/create">
            <Button>Create the first one</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {escrows.map((escrow) => (
            <EscrowCard
              key={escrow.id}
              escrow={escrow}
              role={
                wallet ? getEscrowRole(escrow, wallet.address) : "observer"
              }
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
