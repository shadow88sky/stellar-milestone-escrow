"use client";

import React from "react";
import { format } from "date-fns";
import { Transaction } from "@/types/transaction";
import { TransactionHashLink } from "./TransactionStatusModal";
import { WalletAddressBadge } from "@/components/wallet/WalletAddressBadge";
import { Card, CardHeader } from "@/components/shared/Card";
import { EmptyState } from "@/components/shared/LoadingState";
import { ArrowUpRight } from "lucide-react";

interface PaymentHistoryTableProps {
  transactions: Transaction[];
  tokenSymbol: string;
  tokenDecimals: number;
}

export function PaymentHistoryTable({
  transactions,
  tokenSymbol,
  tokenDecimals,
}: PaymentHistoryTableProps) {
  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader title="Payment History" />
        <EmptyState
          icon={<ArrowUpRight size={20} />}
          title="No payments yet"
          description="Payment records will appear here as milestones are completed."
          className="py-8"
        />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Payment History" />
      <div className="overflow-x-auto -mx-5">
        <table className="w-full">
          <thead>
            <tr className="border-y border-surface-border">
              <th className="text-left text-xs font-medium text-ink-faint px-5 py-2.5">
                Milestone
              </th>
              <th className="text-right text-xs font-medium text-ink-faint px-3 py-2.5">
                Amount
              </th>
              <th className="text-left text-xs font-medium text-ink-faint px-3 py-2.5 hidden sm:table-cell">
                Recipient
              </th>
              <th className="text-left text-xs font-medium text-ink-faint px-3 py-2.5 hidden md:table-cell">
                Date
              </th>
              <th className="text-left text-xs font-medium text-ink-faint px-5 py-2.5">
                TX
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {transactions.map((tx) => {
              const amount = tx.amount
                ? (Number(tx.amount) / 10 ** tokenDecimals).toFixed(2)
                : "—";
              return (
                <tr
                  key={tx.id}
                  className="hover:bg-surface-raised transition-colors"
                >
                  <td className="px-5 py-3">
                    <span className="text-sm text-ink font-medium">
                      {tx.milestoneId}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="font-mono text-sm text-gold-400 font-semibold">
                      {amount} {tokenSymbol}
                    </span>
                  </td>
                  <td className="px-3 py-3 hidden sm:table-cell">
                    {tx.to && (
                      <WalletAddressBadge
                        address={tx.to}
                        showCopy
                        truncate
                        className="text-xs"
                      />
                    )}
                  </td>
                  <td className="px-3 py-3 hidden md:table-cell">
                    <span className="text-xs text-ink-faint">
                      {tx.timestamp
                        ? format(new Date(tx.timestamp), "MMM d, yyyy")
                        : "—"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {tx.hash ? (
                      <TransactionHashLink hash={tx.hash} />
                    ) : (
                      <span className="text-ink-faint text-xs">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
