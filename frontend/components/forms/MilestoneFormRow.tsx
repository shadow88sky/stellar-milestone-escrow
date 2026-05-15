"use client";

import React, { useState } from "react";
import { Trash2, GripVertical, ChevronDown, Check } from "lucide-react";
import { Token } from "@/types/escrow";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
//  MilestoneFormRow
// ─────────────────────────────────────────────

interface MilestoneFormRowProps {
  index: number;
  milestone: {
    id: string;
    title: string;
    description: string;
    amount: string;
  };
  tokenSymbol: string;
  onUpdate: (field: "title" | "description" | "amount", value: string) => void;
  onRemove?: () => void;
  errors?: { title?: string; amount?: string };
}

export function MilestoneFormRow({
  index,
  milestone,
  tokenSymbol,
  onUpdate,
  onRemove,
  errors,
}: MilestoneFormRowProps) {
  return (
    <div className="flex gap-3 p-4 bg-surface-raised border border-surface-border rounded-xl group">
      {/* Number */}
      <div className="flex items-center gap-2 shrink-0 pt-0.5">
        <div className="w-6 h-6 rounded-full bg-surface-overlay border border-surface-border flex items-center justify-center text-xs font-mono text-ink-faint">
          {index + 1}
        </div>
      </div>

      {/* Fields */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex gap-2">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={milestone.title}
              onChange={(e) => onUpdate("title", e.target.value)}
              placeholder={`Milestone ${index + 1} title`}
              className={cn(
                "w-full bg-surface-overlay border rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors",
                errors?.title ? "border-rose-500/50" : "border-surface-border"
              )}
            />
            {errors?.title && (
              <p className="text-rose-400 text-xs mt-0.5">{errors.title}</p>
            )}
          </div>

          {/* Amount */}
          <div className="w-36 shrink-0">
            <div className="relative">
              <input
                type="number"
                value={milestone.amount}
                onChange={(e) => onUpdate("amount", e.target.value)}
                placeholder="0.00"
                min="0"
                step="any"
                className={cn(
                  "w-full bg-surface-overlay border rounded-lg pl-3 pr-14 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors text-right",
                  errors?.amount ? "border-rose-500/50" : "border-surface-border"
                )}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-faint font-medium">
                {tokenSymbol}
              </span>
            </div>
            {errors?.amount && (
              <p className="text-rose-400 text-xs mt-0.5 text-right">{errors.amount}</p>
            )}
          </div>
        </div>

        <textarea
          value={milestone.description}
          onChange={(e) => onUpdate("description", e.target.value)}
          placeholder="Describe the deliverable for this milestone…"
          rows={2}
          className="w-full bg-surface-overlay border border-surface-border rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-stellar-500/60 transition-colors resize-none"
        />
      </div>

      {/* Remove */}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 self-start p-1.5 rounded-lg text-ink-faint hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
          title="Remove milestone"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
//  TokenSelector
// ─────────────────────────────────────────────

interface TokenSelectorProps {
  tokens: Token[];
  selected: Token;
  onChange: (token: Token) => void;
}

export function TokenSelector({ tokens, selected, onChange }: TokenSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 bg-surface-overlay border border-surface-border rounded-xl px-3 py-2.5 text-sm text-ink hover:border-surface-border-bright transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-stellar-600/30 border border-stellar-500/30 flex items-center justify-center text-xs font-bold text-stellar-400">
            {selected.symbol[0]}
          </div>
          <span className="font-medium">{selected.symbol}</span>
          <span className="text-ink-faint text-xs hidden sm:inline">{selected.name}</span>
        </div>
        <ChevronDown
          size={14}
          className={cn("text-ink-faint transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-surface border border-surface-border rounded-xl shadow-xl shadow-black/30 overflow-hidden z-20 animate-slide-up">
          {tokens.map((token) => (
            <button
              key={token.address}
              type="button"
              onClick={() => { onChange(token); setOpen(false); }}
              className="flex items-center justify-between w-full px-3 py-2.5 text-sm hover:bg-surface-raised transition-colors text-left"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-stellar-600/30 border border-stellar-500/30 flex items-center justify-center text-xs font-bold text-stellar-400">
                  {token.symbol[0]}
                </div>
                <div>
                  <p className="font-medium text-ink text-sm">{token.symbol}</p>
                  <p className="text-ink-faint text-xs">{token.name}</p>
                </div>
              </div>
              {selected.address === token.address && (
                <Check size={14} className="text-stellar-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
