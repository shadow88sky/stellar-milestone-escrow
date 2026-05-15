"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  className?: string;
}

export function DashboardLayout({
  children,
  sidebar,
  className,
}: DashboardLayoutProps) {
  return (
    <div
      className={cn(
        "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8",
        className
      )}
    >
      <div
        className={cn(
          "flex gap-8",
          sidebar ? "flex-col lg:flex-row" : "flex-col"
        )}
      >
        {/* Main content */}
        <main className={cn("min-w-0", sidebar ? "flex-1" : "w-full")}>
          {children}
        </main>

        {/* Optional sidebar */}
        {sidebar && (
          <aside className="w-full lg:w-80 xl:w-96 shrink-0 space-y-6">
            {sidebar}
          </aside>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Two-column grid layout variant
// ─────────────────────────────────────────────

interface DashboardGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: 2 | 3 | 4;
}

export function DashboardGrid({
  children,
  className,
  cols = 3,
}: DashboardGridProps) {
  const colClass = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  }[cols];

  return (
    <div className={cn("grid gap-6", colClass, className)}>{children}</div>
  );
}

// ─────────────────────────────────────────────
//  Section with heading
// ─────────────────────────────────────────────

interface DashboardSectionProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function DashboardSection({
  title,
  description,
  action,
  children,
  className,
}: DashboardSectionProps) {
  return (
    <section className={cn("space-y-4", className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-ink-100 font-display">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-sm text-ink-400">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
