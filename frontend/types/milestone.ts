export enum MilestoneStatus {
  Pending = "Pending",
  Submitted = "Submitted",
  Approved = "Approved",
  Paid = "Paid",
  Cancelled = "Cancelled",
}

export interface Milestone {
  id: string;
  escrowId: string;
  order: number;
  title: string;
  description: string;
  amount: bigint;
  status: MilestoneStatus;
  proofLink?: string;
  proofHash?: string;
  submittedAt?: number;
  approvedAt?: number;
  paidAt?: number;
  cancelledAt?: number;
  txHash?: string;
}

export interface MilestoneSubmitParams {
  milestoneId: string;
  proofLink?: string;
  proofHash?: string;
  notes?: string;
}

export interface MilestoneApproveParams {
  milestoneId: string;
}

export interface MilestoneTimelineEvent {
  milestone: Milestone;
  event: MilestoneEventType;
  timestamp: number;
  txHash?: string;
  actor?: string;
}

export type MilestoneEventType =
  | "created"
  | "submitted"
  | "approved"
  | "paid"
  | "cancelled";

export const MILESTONE_STATUS_CONFIG: Record<
  MilestoneStatus,
  {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    dotColor: string;
  }
> = {
  [MilestoneStatus.Pending]: {
    label: "Pending",
    color: "text-ink-muted",
    bgColor: "bg-surface-raised",
    borderColor: "border-surface-border",
    dotColor: "bg-ink-faint",
  },
  [MilestoneStatus.Submitted]: {
    label: "In Review",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    dotColor: "bg-amber-400",
  },
  [MilestoneStatus.Approved]: {
    label: "Approved",
    color: "text-stellar-400",
    bgColor: "bg-stellar-500/10",
    borderColor: "border-stellar-500/30",
    dotColor: "bg-stellar-400",
  },
  [MilestoneStatus.Paid]: {
    label: "Paid",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
    dotColor: "bg-emerald-400",
  },
  [MilestoneStatus.Cancelled]: {
    label: "Cancelled",
    color: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/30",
    dotColor: "bg-rose-400",
  },
};
