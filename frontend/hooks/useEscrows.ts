"use client";

import { useState, useEffect, useCallback } from "react";
import { EscrowSummary } from "@/types/escrow";
import {
  getAllEscrows,
  getEscrowsByMaintainer,
  getEscrowsByContributor,
} from "@/lib/stellar/contract-client";
import { NetworkType } from "@/lib/stellar/network";

export type EscrowFilter = "all" | "maintainer" | "contributor";

export interface UseEscrowsReturn {
  escrows: EscrowSummary[];
  isLoading: boolean;
  error: string | null;
  filter: EscrowFilter;
  setFilter: (f: EscrowFilter) => void;
  refetch: () => void;
}

export function useEscrows(
  walletAddress?: string | null,
  network: NetworkType = "testnet"
): UseEscrowsReturn {
  const [escrows, setEscrows] = useState<EscrowSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<EscrowFilter>("all");

  const fetchEscrows = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let data: EscrowSummary[];
      if (filter === "maintainer" && walletAddress) {
        data = await getEscrowsByMaintainer(walletAddress, network);
      } else if (filter === "contributor" && walletAddress) {
        data = await getEscrowsByContributor(walletAddress, network);
      } else {
        data = await getAllEscrows(network);
      }
      setEscrows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load escrows");
    } finally {
      setIsLoading(false);
    }
  }, [filter, walletAddress, network]);

  useEffect(() => {
    fetchEscrows();
  }, [fetchEscrows]);

  return { escrows, isLoading, error, filter, setFilter, refetch: fetchEscrows };
}
