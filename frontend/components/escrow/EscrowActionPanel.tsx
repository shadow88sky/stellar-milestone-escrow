"use client";

import React, { useState } from "react";
import { CheckCircle, DollarSign, XCircle, RotateCcw } from "lucide-react";
import { Escrow, EscrowRole } from "@/types/escrow";
import { Milestone, MilestoneStatus } from "@/types/milestone";
import { Button } from "@/components/shared/Button";
import { Card, CardHeader } from "@/components/shared/Card";
import { useTransaction } from "@/hooks/useTransaction";
import {
  approveMilestone,
  releasePayment,
  cancelEscrow,
  refundRemainingFunds,
} from "@/lib/stellar/contract-client";
import { ErrorMessage } from "@/components/shared/LoadingState";

interface EscrowActionPanelProps {
  escrow: Escrow;
  role: EscrowRole;
  onActionComplete: () => void;
}

export function EscrowActionPanel({
  escrow,
  role,
  onActionComplete,
}: EscrowActionPanelProps) {
  const { txState, execute } = useTransaction();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const submittedMilestones = escrow.milestones.filter(
    (m) => m.status === MilestoneStatus.Submitted
  );
  const approvedMilestones = escrow.milestones.filter(
    (m) => m.status === MilestoneStatus.Approved
  );

  const handleApprove = async (milestone: Milestone) => {
    const result = await execute(
      "approve_milestone",
      `Approving "${milestone.title}"`,
      () => approveMilestone(escrow.id, milestone.id)
    );
    if (result) onActionComplete();
  };

  const handleRelease = async (milestone: Milestone) => {
    const result = await execute(
      "release_payment",
      `Releasing payment for "${milestone.title}"`,
      () => releasePayment(escrow.id, milestone.id)
    );
    if (result) onActionComplete();
  };

  const handleCancel = async () => {
    const result = await execute(
      "cancel_escrow",
      "Cancelling escrow",
      () => cancelEscrow(escrow.id)
    );
    if (result) { setConfirmCancel(false); onActionComplete(); }
  };

  const handleRefund = async () => {
    const result = await execute(
      "refund_funds",
      "Refunding remaining funds",
      () => refundRemainingFunds(escrow.id)
    );
    if (result) onActionComplete();
  };

  const isPending = txState.status === "pending";

  if (role === "observer") {
    return null;
  }

  if (role === "maintainer") {
    const hasActions =
      submittedMilestones.length > 0 ||
      approvedMilestones.length > 0 ||
      escrow.status === "Active";

    if (!hasActions) return null;

    return (
      <Card>
        <CardHeader title="Maintainer Actions" />

        {txState.status === "error" && (
          <ErrorMessage message={txState.error || "Transaction failed"} inline className="mb-3" />
        )}

        {/* Approve submitted milestones */}
        {submittedMilestones.length > 0 && (
          <div className="space-y-2 mb-4">
            <p className="text-ink-faint text-xs font-medium uppercase tracking-wider">
              Awaiting Review
            </p>
            {submittedMilestones.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl"
              >
                <div className="min-w-0">
                  <p className="text-ink text-sm font-medium truncate">{m.title}</p>
                  {m.proofLink && (
                    <a
                      href={m.proofLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-stellar-400 text-xs hover:underline"
                    >
                      View proof →
                    </a>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="success"
                  isLoading={isPending}
                  onClick={() => handleApprove(m)}
                  leftIcon={<CheckCircle size={14} />}
                >
                  Approve
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Release approved milestones */}
        {approvedMilestones.length > 0 && (
          <div className="space-y-2 mb-4">
            <p className="text-ink-faint text-xs font-medium uppercase tracking-wider">
              Ready to Pay
            </p>
            {approvedMilestones.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl"
              >
                <div className="min-w-0">
                  <p className="text-ink text-sm font-medium truncate">{m.title}</p>
                  <p className="text-emerald-400 text-xs font-mono">
                    {(Number(m.amount) / 1e7).toFixed(2)} XLM
                  </p>
                </div>
                <Button
                  size="sm"
                  isLoading={isPending}
                  onClick={() => handleRelease(m)}
                  leftIcon={<DollarSign size={14} />}
                >
                  Release
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Cancel / Refund */}
        {escrow.status === "Active" && (
          <div className="pt-3 border-t border-surface-border space-y-2">
            {escrow.status === "Cancelled" ? (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                isLoading={isPending}
                onClick={handleRefund}
                leftIcon={<RotateCcw size={14} />}
              >
                Refund Remaining Funds
              </Button>
            ) : confirmCancel ? (
              <div className="space-y-2">
                <p className="text-amber-400 text-xs">
                  This will cancel all pending milestones. Paid milestones remain final.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    fullWidth
                    isLoading={isPending}
                    onClick={handleCancel}
                  >
                    Confirm Cancel
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmCancel(false)}
                  >
                    Back
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => setConfirmCancel(true)}
                leftIcon={<XCircle size={14} />}
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
              >
                Cancel Escrow
              </Button>
            )}
          </div>
        )}
      </Card>
    );
  }

  return null;
}
