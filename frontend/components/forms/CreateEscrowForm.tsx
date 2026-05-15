"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Calendar, Info } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Card, CardHeader, CardDivider } from "@/components/shared/Card";
import { ErrorMessage } from "@/components/shared/LoadingState";
import { TokenSelector } from "./TokenSelector";
import { MilestoneFormRow } from "./MilestoneFormRow";
import { isValidStellarAddress } from "@/lib/stellar/wallet";
import { SUPPORTED_TOKENS } from "@/lib/stellar/network";
import { createEscrow } from "@/lib/stellar/contract-client";
import { useTransaction } from "@/hooks/useTransaction";
import { TransactionStatusModal } from "@/components/transaction/TransactionStatusModal";
import { Token } from "@/types/escrow";
import { cn } from "@/lib/utils";

interface MilestoneInput {
  id: string;
  title: string;
  description: string;
  amount: string;
}

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

const DEFAULT_MILESTONE: MilestoneInput = {
  id: generateId(),
  title: "",
  description: "",
  amount: "",
};

export function CreateEscrowForm() {
  const router = useRouter();
  const { txState, execute, reset } = useTransaction();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contributor, setContributor] = useState("");
  const [selectedToken, setSelectedToken] = useState<Token>(SUPPORTED_TOKENS[0]);
  const [deadline, setDeadline] = useState("");
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { ...DEFAULT_MILESTONE, id: generateId() },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalAmount = milestones.reduce((sum, m) => {
    const n = parseFloat(m.amount);
    return sum + (isNaN(n) ? 0 : n);
  }, 0);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Title is required";
    if (!contributor.trim()) newErrors.contributor = "Contributor address is required";
    else if (!isValidStellarAddress(contributor))
      newErrors.contributor = "Invalid Stellar address (must start with G)";
    if (milestones.length === 0) newErrors.milestones = "At least one milestone required";
    milestones.forEach((m, i) => {
      if (!m.title.trim()) newErrors[`m_title_${i}`] = "Title required";
      if (!m.amount || parseFloat(m.amount) <= 0)
        newErrors[`m_amount_${i}`] = "Amount must be > 0";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const result = await execute("create_escrow", "Creating escrow", () =>
      createEscrow({
        title,
        description,
        contributor,
        token: selectedToken,
        totalAmount: totalAmount.toString(),
        milestones: milestones.map((m, i) => ({
          title: m.title,
          description: m.description,
          amount: m.amount,
          order: i + 1,
        })),
        deadline: deadline ? new Date(deadline) : undefined,
      })
    );

    if (result) {
      setTimeout(() => {
        router.push(`/escrows/${result.escrowId}`);
      }, 1500);
    }
  };

  const addMilestone = () => {
    setMilestones((prev) => [...prev, { ...DEFAULT_MILESTONE, id: generateId() }]);
  };

  const removeMilestone = (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const updateMilestone = (id: string, field: keyof MilestoneInput, value: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Escrow Details */}
        <Card>
          <CardHeader title="Escrow Details" subtitle="Basic information about this escrow" />

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1.5">
                Project Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Soroban Contract Development"
                className={cn(
                  "w-full bg-surface-overlay border rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors",
                  errors.title ? "border-rose-500/50" : "border-surface-border"
                )}
              />
              {errors.title && <p className="text-rose-400 text-xs mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the project scope and deliverables…"
                rows={3}
                className="w-full bg-surface-overlay border border-surface-border rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors resize-none"
              />
            </div>
          </div>
        </Card>

        {/* Parties & Token */}
        <Card>
          <CardHeader title="Parties & Payment" subtitle="Who is the work assigned to, and in which token?" />

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1.5">
                Contributor Wallet Address <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={contributor}
                onChange={(e) => setContributor(e.target.value)}
                placeholder="GABC…XYZ"
                className={cn(
                  "w-full bg-surface-overlay border rounded-xl px-4 py-2.5 text-sm font-mono text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors",
                  errors.contributor ? "border-rose-500/50" : "border-surface-border"
                )}
              />
              {errors.contributor && (
                <p className="text-rose-400 text-xs mt-1">{errors.contributor}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink-muted mb-1.5">
                  Payment Token
                </label>
                <TokenSelector
                  tokens={SUPPORTED_TOKENS}
                  selected={selectedToken}
                  onChange={setSelectedToken}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-muted mb-1.5">
                  <span className="flex items-center gap-1">
                    <Calendar size={13} /> Deadline (optional)
                  </span>
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full bg-surface-overlay border border-surface-border rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-stellar-500/60 transition-colors"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Milestones */}
        <Card>
          <CardHeader
            title="Milestones"
            subtitle="Break the work into clear, payable milestones"
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addMilestone}
                leftIcon={<Plus size={14} />}
              >
                Add
              </Button>
            }
          />

          {errors.milestones && (
            <ErrorMessage message={errors.milestones} inline className="mb-3" />
          )}

          <div className="space-y-3">
            {milestones.map((m, i) => (
              <MilestoneFormRow
                key={m.id}
                index={i}
                milestone={m}
                tokenSymbol={selectedToken.symbol}
                onUpdate={(field, value) => updateMilestone(m.id, field, value)}
                onRemove={milestones.length > 1 ? () => removeMilestone(m.id) : undefined}
                errors={{
                  title: errors[`m_title_${i}`],
                  amount: errors[`m_amount_${i}`],
                }}
              />
            ))}
          </div>

          <CardDivider />

          {/* Total */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-ink-faint text-sm">
              <Info size={13} />
              Total escrowed amount
            </div>
            <div className="text-right">
              <span className="font-display font-bold text-gold-400 text-xl">
                {totalAmount.toFixed(2)}
              </span>
              <span className="text-ink-muted text-sm ml-1.5">{selectedToken.symbol}</span>
            </div>
          </div>
        </Card>

        {/* Submit */}
        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={txState.status === "pending"}
        >
          Create Escrow & Lock Funds
        </Button>
      </form>

      <TransactionStatusModal txState={txState} onClose={reset} />
    </>
  );
}
