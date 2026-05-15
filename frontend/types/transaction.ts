export type TransactionStatus = "idle" | "pending" | "success" | "error";

export type TransactionType =
  | "create_escrow"
  | "deposit_funds"
  | "submit_milestone"
  | "approve_milestone"
  | "release_payment"
  | "cancel_escrow"
  | "refund_funds";

export interface Transaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  hash?: string;
  escrowId?: string;
  milestoneId?: string;
  amount?: bigint;
  token?: string;
  from?: string;
  to?: string;
  timestamp: number;
  error?: string;
  ledger?: number;
}

export interface TransactionState {
  status: TransactionStatus;
  type?: TransactionType;
  hash?: string;
  error?: string;
  label?: string;
}

export interface PaymentRecord {
  id: string;
  escrowId: string;
  milestoneId: string;
  milestoneTitle: string;
  amount: bigint;
  token: string;
  tokenDecimals: number;
  recipient: string;
  txHash: string;
  timestamp: number;
  ledger?: number;
}

export const TRANSACTION_LABELS: Record<TransactionType, string> = {
  create_escrow: "Creating Escrow",
  deposit_funds: "Depositing Funds",
  submit_milestone: "Submitting Milestone",
  approve_milestone: "Approving Milestone",
  release_payment: "Releasing Payment",
  cancel_escrow: "Cancelling Escrow",
  refund_funds: "Issuing Refund",
};

export const TRANSACTION_SUCCESS_LABELS: Record<TransactionType, string> = {
  create_escrow: "Escrow Created",
  deposit_funds: "Funds Deposited",
  submit_milestone: "Milestone Submitted",
  approve_milestone: "Milestone Approved",
  release_payment: "Payment Released",
  cancel_escrow: "Escrow Cancelled",
  refund_funds: "Refund Issued",
};
