"use client";

import { useState, useCallback } from "react";
import { TransactionState, TransactionType } from "@/types/transaction";
import toast from "react-hot-toast";

export interface UseTransactionReturn {
  txState: TransactionState;
  execute: <T>(
    type: TransactionType,
    label: string,
    fn: () => Promise<T>
  ) => Promise<T | null>;
  reset: () => void;
}

const INITIAL_STATE: TransactionState = { status: "idle" };

export function useTransaction(): UseTransactionReturn {
  const [txState, setTxState] = useState<TransactionState>(INITIAL_STATE);

  const execute = useCallback(
    async <T>(
      type: TransactionType,
      label: string,
      fn: () => Promise<T>
    ): Promise<T | null> => {
      setTxState({ status: "pending", type, label });
      try {
        const result = await fn();
        const hash =
          result && typeof result === "object" && "txHash" in result
            ? (result as { txHash: string }).txHash
            : undefined;

        setTxState({ status: "success", type, label, hash });
        toast.success(label + " successful!");
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Transaction failed";
        setTxState({ status: "error", type, label, error: message });
        toast.error(message);
        return null;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setTxState(INITIAL_STATE);
  }, []);

  return { txState, execute, reset };
}
