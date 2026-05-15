"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: "none" | "blue" | "gold" | "emerald";
  interactive?: boolean;
  padded?: boolean;
}

const glowStyles = {
  none: "",
  blue: "hover:shadow-glow-blue/20 hover:border-stellar-500/30",
  gold: "hover:shadow-glow-gold/20 hover:border-gold-500/30",
  emerald: "hover:shadow-glow-emerald/20 hover:border-emerald-500/30",
};

export function Card({
  glow = "none",
  interactive,
  padded = true,
  children,
  className,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        "bg-surface border border-surface-border rounded-2xl shadow-card shadow-inner-glow bg-card-shine",
        padded && "p-5",
        interactive &&
          "cursor-pointer transition-all duration-200 hover:border-surface-border-bright hover:shadow-card-hover",
        interactive && glowStyles[glow],
        className
      )}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function CardHeader({
  title,
  subtitle,
  action,
  children,
  className,
  ...props
}: CardHeaderProps) {
  return (
    <div
      {...props}
      className={cn("flex items-start justify-between gap-4 mb-4", className)}
    >
      <div className="min-w-0">
        {title && (
          <h3 className="font-display font-semibold text-ink text-base leading-tight">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-ink-muted text-sm mt-0.5">{subtitle}</p>
        )}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardDivider({ className }: { className?: string }) {
  return (
    <div className={cn("border-t border-surface-border my-4 -mx-5", className)} />
  );
}
