"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "./Button";

// ─────────────────────────────────────────────
//  Loading State
// ─────────────────────────────────────────────

interface LoadingStateProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingState({
  message = "Loading…",
  size = "md",
  className,
}: LoadingStateProps) {
  const barCount = size === "sm" ? 3 : size === "lg" ? 6 : 4;
  const heights = ["h-3", "h-4", "h-2", "h-4", "h-3", "h-2"];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        size === "sm" ? "py-8" : size === "lg" ? "py-20" : "py-12",
        className
      )}
    >
      {/* Animated bars */}
      <div className="flex items-end gap-1.5 h-8">
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-1.5 bg-stellar-500/60 rounded-full animate-pulse",
              heights[i % heights.length]
            )}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
      <p className="text-ink-muted text-sm">{message}</p>
    </div>
  );
}

// Skeleton shimmer card
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "bg-surface border border-surface-border rounded-2xl p-5 overflow-hidden",
        className
      )}
    >
      <div className="space-y-3">
        <div className="h-4 bg-surface-overlay rounded-lg w-2/3 animate-pulse" />
        <div className="h-3 bg-surface-overlay rounded-lg w-full animate-pulse" />
        <div className="h-3 bg-surface-overlay rounded-lg w-4/5 animate-pulse" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 bg-surface-overlay rounded-lg w-16 animate-pulse" />
          <div className="h-6 bg-surface-overlay rounded-lg w-20 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Empty State
// ─────────────────────────────────────────────

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-16 px-8 text-center",
        className
      )}
    >
      <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-overlay border border-surface-border text-ink-faint">
        {icon || <Inbox size={24} />}
      </div>
      <div className="space-y-1.5">
        <h3 className="font-display font-semibold text-ink text-base">{title}</h3>
        {description && (
          <p className="text-ink-muted text-sm max-w-xs">{description}</p>
        )}
      </div>
      {action && (
        <Button size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
//  Error Message
// ─────────────────────────────────────────────

interface ErrorMessageProps {
  message: string;
  title?: string;
  onRetry?: () => void;
  className?: string;
  inline?: boolean;
}

export function ErrorMessage({
  message,
  title,
  onRetry,
  className,
  inline,
}: ErrorMessageProps) {
  if (inline) {
    return (
      <div
        className={cn(
          "flex items-start gap-2 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20",
          className
        )}
      >
        <AlertCircle
          size={14}
          className="shrink-0 mt-0.5 text-rose-400"
        />
        <p className="text-rose-400 text-sm">{message}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-12 px-8 text-center",
        className
      )}
    >
      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
        <AlertCircle size={22} />
      </div>
      <div className="space-y-1">
        <h3 className="font-display font-semibold text-ink text-base">
          {title || "Something went wrong"}
        </h3>
        <p className="text-ink-muted text-sm max-w-xs">{message}</p>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw size={14} />}
        >
          Try again
        </Button>
      )}
    </div>
  );
}
