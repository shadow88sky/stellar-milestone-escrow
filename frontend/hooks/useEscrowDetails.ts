"use client";

import { useState, useEffect, useCallback } from "react";
import { Escrow } from "@/types/escrow";
import { Milestone, MilestoneStatus } from "@/types/milestone";
import { Transaction } from "@/types/transaction";
import {
  getEscrowDetails,
  getPaymentHistory,
} from "@/lib/stellar/contract-client";
import { NetworkType } from "@/lib/stellar/network";

export interface UseEscrowDetailsReturn {
  escrow: Escrow | null;
  milestones: Milestone[];
  paymentHistory: Transaction[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  // Computed
  activeIndex: number;
  progress: number;
}

export function useEscrowDetails(
  escrowId: string | null,
  network: NetworkType = "testnet"
): UseEscrowDetailsReturn {
  const [escrow, setEscrow] = useState<Escrow | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!escrowId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [details, history] = await Promise.all([
        getEscrowDetails(escrowId, network),
        getPaymentHistory(escrowId, network),
      ]);
      setEscrow(details);
      setPaymentHistory(history);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load escrow details");
    } finally {
      setIsLoading(false);
    }
  }, [escrowId, network]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const milestones = escrow?.milestones || [];
  const paid = milestones.filter((m) => m.status === MilestoneStatus.Paid).length;
  const progress = milestones.length ? Math.round((paid / milestones.length) * 100) : 0;

  // Index of the first non-paid, non-cancelled milestone
  const activeIndex = milestones.findIndex(
    (m) => m.status === MilestoneStatus.Pending || m.status === MilestoneStatus.Submitted
  );

  return {
    escrow,
    milestones,
    paymentHistory,
    isLoading,
    error,
    refetch: fetchDetails,
    activeIndex,
    progress,
  };
}
