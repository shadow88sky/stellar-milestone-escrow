import { Milestone, MilestoneStatus } from "./milestone";

export type EscrowStatus =
  | "Active"
  | "Completed"
  | "Cancelled"
  | "Pending"
  | "Expired";

export interface Escrow {
  id: string;
  contractAddress: string;
  maintainer: string;
  contributor: string;
  token: Token;
  totalAmount: bigint;
  depositedAmount: bigint;
  releasedAmount: bigint;
  milestones: Milestone[];
  status: EscrowStatus;
  createdAt: number; // Unix timestamp
  deadline?: number; // Unix timestamp
  title: string;
  description?: string;
  metadataHash?: string;
}

export interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoUrl?: string;
}

export interface CreateEscrowParams {
  contributor: string;
  token: Token;
  totalAmount: string;
  milestones: CreateMilestoneParam[];
  deadline?: Date;
  title: string;
  description?: string;
}

export interface CreateMilestoneParam {
  title: string;
  description: string;
  amount: string;
  order: number;
}

export interface EscrowSummary {
  id: string;
  contractAddress: string;
  title: string;
  maintainer: string;
  contributor: string;
  token: Token;
  totalAmount: bigint;
  releasedAmount: bigint;
  totalMilestones: number;
  completedMilestones: number;
  status: EscrowStatus;
  createdAt: number;
  deadline?: number;
}

export interface EscrowStats {
  totalEscrows: number;
  totalValueLocked: bigint;
  completedEscrows: number;
  activeEscrows: number;
  totalReleased: bigint;
}

export type EscrowRole = "maintainer" | "contributor" | "observer";

export function getEscrowRole(
  escrow: Escrow | EscrowSummary,
  walletAddress: string | null
): EscrowRole {
  if (!walletAddress) return "observer";
  if (escrow.maintainer.toLowerCase() === walletAddress.toLowerCase())
    return "maintainer";
  if (escrow.contributor.toLowerCase() === walletAddress.toLowerCase())
    return "contributor";
  return "observer";
}

export function computeEscrowProgress(escrow: Escrow): number {
  if (!escrow.milestones.length) return 0;
  const paid = escrow.milestones.filter(
    (m) => m.status === MilestoneStatus.Paid
  ).length;
  return Math.round((paid / escrow.milestones.length) * 100);
}

export function formatTokenAmount(amount: bigint, decimals: number): string {
  const divisor = BigInt(10 ** decimals);
  const whole = amount / divisor;
  const remainder = amount % divisor;
  if (remainder === 0n) return whole.toString();
  const remainderStr = remainder.toString().padStart(decimals, "0").slice(0, 4);
  return `${whole}.${remainderStr}`;
}
