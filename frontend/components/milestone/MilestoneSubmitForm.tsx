"use client";

import React, { useState } from "react";
import { Link, Hash, Send, ChevronDown } from "lucide-react";
import { Milestone, MilestoneStatus } from "@/types/milestone";
import { Button } from "@/components/shared/Button";
import { Card, CardHeader } from "@/components/shared/Card";
import { useTransaction } from "@/hooks/useTransaction";
import { submitMilestone } from "@/lib/stellar/contract-client";
import { ErrorMessage } from "@/components/shared/LoadingState";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
//  MilestoneSubmitForm
// ─────────────────────────────────────────────

interface MilestoneSubmitFormProps {
  milestone: Milestone;
  tokenSymbol: string;
  tokenDecimals: number;
  onComplete: () => void;
}

export function MilestoneSubmitForm({
  milestone,
  tokenSymbol,
  tokenDecimals,
  onComplete,
}: MilestoneSubmitFormProps) {
  const [proofLink, setProofLink] = useState("");
  const [notes, setNotes] = useState("");
  const [expanded, setExpanded] = useState(false);
  const { txState, execute } = useTransaction();

  const isPending = txState.status === "pending";
  const amount = (Number(milestone.amount) / 10 ** tokenDecimals).toFixed(2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await execute(
      "submit_milestone",
      `Submitting "${milestone.title}"`,
      () =>
        submitMilestone({
          milestoneId: milestone.id,
          proofLink: proofLink || undefined,
          notes: notes || undefined,
        })
    );
    if (result) onComplete();
  };

  if (milestone.status !== MilestoneStatus.Pending) return null;

  return (
    <Card className="border-stellar-500/25 bg-stellar-500/5">
      <CardHeader
        title="Submit for Review"
        subtitle={`${milestone.title} · ${amount} ${tokenSymbol}`}
        action={
          <button
            onClick={() => setExpanded((e) => !e)}
            className="text-ink-faint hover:text-ink transition-colors"
          >
            <ChevronDown
              size={18}
              className={cn("transition-transform", expanded && "rotate-180")}
            />
          </button>
        }
      />

      <div className={cn("space-y-3", !expanded && "hidden")}>
        {txState.status === "error" && (
          <ErrorMessage message={txState.error || ""} inline />
        )}

        <div>
          <label className="block text-xs text-ink-muted font-medium mb-1.5">
            Proof of work link
          </label>
          <div className="relative">
            <Link
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
            />
            <input
              type="url"
              value={proofLink}
              onChange={(e) => setProofLink(e.target.value)}
              placeholder="https://github.com/your-pr"
              className="w-full bg-surface-overlay border border-surface-border rounded-xl pl-9 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-ink-muted font-medium mb-1.5">
            Notes (optional)
          </label>
          <div className="relative">
            <Hash
              size={14}
              className="absolute left-3 top-3 text-ink-faint"
            />
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe what you completed…"
              rows={3}
              className="w-full bg-surface-overlay border border-surface-border rounded-xl pl-9 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors resize-none"
            />
          </div>
        </div>

        <Button
          fullWidth
          isLoading={isPending}
          onClick={handleSubmit}
          leftIcon={<Send size={14} />}
        >
          Submit Milestone
        </Button>
      </div>

      {!expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="w-full mt-2 py-1.5 text-stellar-400 text-sm hover:text-stellar-300 transition-colors"
        >
          Open submission form
        </button>
      )}
    </Card>
  );
}

// ─────────────────────────────────────────────
//  MilestoneTimeline
// ─────────────────────────────────────────────

interface MilestoneTimelineProps {
  milestones: Milestone[];
  tokenSymbol: string;
  tokenDecimals: number;
  activeIndex: number;
  role: "maintainer" | "contributor" | "observer";
  onSubmit: () => void;
}

export function MilestoneTimeline({
  milestones,
  tokenSymbol,
  tokenDecimals,
  activeIndex,
  role,
  onSubmit,
}: MilestoneTimelineProps) {
  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-[11px] top-4 bottom-4 w-px bg-surface-border" />

      <div className="space-y-3">
        {milestones.map((m, i) => {
          const isPaid = m.status === MilestoneStatus.Paid;
          const isActive = i === activeIndex;
          const isSubmittable =
            role === "contributor" &&
            isActive &&
            m.status === MilestoneStatus.Pending;

          return (
            <div key={m.id} className="relative pl-8">
              {/* Dot */}
              <div
                className={cn(
                  "absolute left-0 top-4 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold z-10",
                  isPaid
                    ? "bg-emerald-500 border-emerald-400 text-white"
                    : isActive
                    ? "bg-stellar-600 border-stellar-400 text-white"
                    : "bg-surface-overlay border-surface-border text-ink-faint"
                )}
              >
                {isPaid ? "✓" : i + 1}
              </div>

              <div
                className={cn(
                  "rounded-xl border p-4 transition-all",
                  isPaid
                    ? "bg-emerald-500/5 border-emerald-500/20"
                    : isActive
                    ? "bg-stellar-500/5 border-stellar-500/20"
                    : "bg-surface-raised border-surface-border opacity-60"
                )}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <h4 className="font-medium text-ink text-sm">{m.title}</h4>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-gold-400">
                      {(Number(m.amount) / 10 ** tokenDecimals).toFixed(2)} {tokenSymbol}
                    </span>
                  </div>
                </div>
                <p className="text-ink-faint text-xs leading-relaxed">{m.description}</p>

                {isSubmittable && (
                  <div className="mt-3">
                    <MilestoneSubmitForm
                      milestone={m}
                      tokenSymbol={tokenSymbol}
                      tokenDecimals={tokenDecimals}
                      onComplete={onSubmit}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
