import React from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
}

export function PageContainer({
  children,
  className,
  narrow,
}: PageContainerProps) {
  return (
    <main
      className={cn(
        "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
        narrow && "max-w-3xl",
        className
      )}
    >
      {children}
    </main>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  action,
  breadcrumb,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-8", className)}>
      <div className="min-w-0">
        {breadcrumb && (
          <div className="mb-2 text-sm text-ink-faint">{breadcrumb}</div>
        )}
        <h1 className="font-display font-bold text-ink text-2xl sm:text-3xl tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-ink-muted text-sm sm:text-base mt-1.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
