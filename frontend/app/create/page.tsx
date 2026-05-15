import React from "react";
import { PageContainer, PageHeader } from "@/components/layout/PageContainer";
import { CreateEscrowForm } from "@/components/forms/CreateEscrowForm";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata = {
  title: "Create Escrow | Stellar Milestone Escrow",
  description: "Create a new milestone-based escrow on Stellar/Soroban.",
};

export default function CreateEscrowPage() {
  return (
    <PageContainer narrow>
      <PageHeader
        title="Create Escrow"
        subtitle="Lock funds in a smart contract and define the milestones for your project."
        breadcrumb={
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 text-ink-faint hover:text-ink transition-colors"
          >
            <ChevronLeft size={14} />
            Dashboard
          </Link>
        }
      />
      <CreateEscrowForm />
    </PageContainer>
  );
}
