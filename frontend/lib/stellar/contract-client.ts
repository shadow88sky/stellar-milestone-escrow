/**
 * lib/stellar/contract-client.ts
 *
 * Part 3 — Real Soroban SDK integration.
 * Replace mock data with actual on-chain calls.
 *
 * Environment variables required:
 *   NEXT_PUBLIC_ESCROW_CONTRACT_ID   — the deployed contract address
 *   NEXT_PUBLIC_STELLAR_RPC_URL      — Soroban RPC endpoint
 *   NEXT_PUBLIC_STELLAR_NETWORK      — "testnet" | "mainnet" | "futurenet"
 */

import {
  Contract,
  SorobanRpc,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
  xdr,
  Address,
} from "@stellar/stellar-sdk";

import {
  Escrow,
  EscrowSummary,
  EscrowStats,
  CreateEscrowParams,
  Token,
} from "@/types/escrow";
import { Milestone, MilestoneStatus, MilestoneSubmitParams } from "@/types/milestone";
import { PaymentRecord } from "@/types/transaction";
import { NETWORKS, NetworkType, SUPPORTED_TOKENS } from "./network";
import { getWalletAddress, signTransaction } from "./wallet";

// ─────────────────────────────────────────────
//  Config
// ─────────────────────────────────────────────

const CONTRACT_ID =
  process.env.NEXT_PUBLIC_ESCROW_CONTRACT_ID ??
  "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2KM";

function getRpcUrl(network: NetworkType): string {
  return process.env.NEXT_PUBLIC_STELLAR_RPC_URL ?? NETWORKS[network].rpcUrl;
}

function getNetworkPassphrase(network: NetworkType): string {
  const map: Record<NetworkType, string> = {
    testnet: Networks.TESTNET,
    mainnet: Networks.PUBLIC,
    futurenet: Networks.FUTURENET,
  };
  return map[network];
}

async function getServer(network: NetworkType) {
  return new SorobanRpc.Server(getRpcUrl(network));
}

// ─────────────────────────────────────────────
//  Transaction builder
// ─────────────────────────────────────────────

async function simulateAndSubmit(
  network: NetworkType,
  sourceAddress: string,
  contractId: string,
  method: string,
  args: xdr.ScVal[]
): Promise<{ hash: string }> {
  const server = await getServer(network);
  const sourceAccount = await server.getAccount(sourceAddress);

  const contract = new Contract(contractId);
  const tx = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: getNetworkPassphrase(network),
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const simResult = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const preparedTx = SorobanRpc.assembleTransaction(tx, simResult).build();
  const signedXdr = await signTransaction(preparedTx.toXDR(), network);

  const response = await server.sendTransaction(
    TransactionBuilder.fromXDR(signedXdr, getNetworkPassphrase(network))
  );

  if (response.status === "ERROR") {
    throw new Error(`Transaction failed: ${JSON.stringify(response.errorResult)}`);
  }

  // Poll for finality
  let attempts = 0;
  while (attempts < 20) {
    await new Promise((r) => setTimeout(r, 1500));
    const poll = await server.getTransaction(response.hash);
    if (poll.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
      return { hash: response.hash };
    }
    if (poll.status === SorobanRpc.Api.GetTransactionStatus.FAILED) {
      throw new Error("Transaction confirmed as FAILED on chain");
    }
    attempts++;
  }

  return { hash: response.hash };
}

// ─────────────────────────────────────────────
//  Type converters
// ─────────────────────────────────────────────

function parseMilestoneStatus(raw: string): MilestoneStatus {
  const map: Record<string, MilestoneStatus> = {
    Pending: MilestoneStatus.Pending,
    Submitted: MilestoneStatus.Submitted,
    Approved: MilestoneStatus.Approved,
    Paid: MilestoneStatus.Paid,
  };
  return map[raw] ?? MilestoneStatus.Pending;
}

function parseMilestone(obj: Record<string, unknown>): Milestone {
  return {
    id: String(obj.id),
    contractIndex: Number(obj.id),
    title: String(obj.title),
    description: String(obj.description),
    amount: BigInt(String(obj.amount)),
    status: parseMilestoneStatus(String(obj.status)),
    proof: obj.proof != null ? String(obj.proof) : undefined,
    submittedAt: obj.submitted_at != null ? Number(obj.submitted_at) * 1000 : undefined,
    approvedAt: obj.approved_at != null ? Number(obj.approved_at) * 1000 : undefined,
    paidAt: obj.paid_at != null ? Number(obj.paid_at) * 1000 : undefined,
    txHash: obj.paid_tx_hash != null
      ? Buffer.from(obj.paid_tx_hash as Uint8Array).toString("hex")
      : undefined,
  };
}

function parseEscrow(
  obj: Record<string, unknown>,
  contractAddress: string
): Escrow {
  const milestones = ((obj.milestones as unknown[]) ?? []).map((m) =>
    parseMilestone(m as Record<string, unknown>)
  );

  const tokenAddr = String(obj.token);
  const token: Token =
    SUPPORTED_TOKENS.find((t) => t.address === tokenAddr) ?? {
      symbol: "XLM",
      name: "Stellar Lumens",
      address: tokenAddr,
      decimals: 7,
      isNative: tokenAddr === "native",
    };

  const totalAmount = BigInt(String(obj.total_amount));
  const releasedAmount = BigInt(String(obj.released_amount));

  const statusMap: Record<string, Escrow["status"]> = {
    Pending: "pending",
    Active: "active",
    Completed: "completed",
    Cancelled: "cancelled",
  };

  return {
    id: contractAddress.slice(-8),
    contractAddress,
    title: String(obj.title),
    description: String(obj.description ?? ""),
    maintainer: String(obj.maintainer),
    contributor: String(obj.contributor),
    token,
    totalAmount,
    releasedAmount,
    lockedAmount: totalAmount - releasedAmount,
    status: statusMap[String(obj.status)] ?? "active",
    createdAt: Number(obj.created_at) * 1000,
    deadline: obj.deadline != null ? Number(obj.deadline) * 1000 : undefined,
    totalMilestones: milestones.length,
    completedMilestones: milestones.filter((m) => m.status === MilestoneStatus.Paid).length,
    milestones,
  };
}

// ─────────────────────────────────────────────
//  Read helpers (simulation, no auth needed)
// ─────────────────────────────────────────────

async function readContract(
  network: NetworkType,
  contractId: string,
  method: string,
  args: xdr.ScVal[] = []
): Promise<unknown | null> {
  try {
    const server = await getServer(network);
    const contract = new Contract(contractId);
    // Use a well-known testnet source account that always has sequence 0 for sims
    const SIM_ACCOUNT = "GAHJJJKMOKYE4RVPZEWZTKH5FVI4PA3VL7GK2LFNUBSGBV7MNKZ5GEN";
    const account = await server.getAccount(SIM_ACCOUNT).catch(() => null);
    if (!account) return null;

    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: getNetworkPassphrase(network),
    })
      .addOperation(contract.call(method, ...args))
      .setTimeout(30)
      .build();

    const sim = await server.simulateTransaction(tx);
    if (!SorobanRpc.Api.isSimulationSuccess(sim)) return null;
    const retval = sim.result?.retval;
    if (!retval) return null;
    return scValToNative(retval);
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────
//  Public API
// ─────────────────────────────────────────────

export async function createEscrow(
  params: CreateEscrowParams,
  network: NetworkType = "testnet"
): Promise<{ contractAddress: string; txHash: string }> {
  const sourceAddress = await getWalletAddress();

  const args: xdr.ScVal[] = [
    nativeToScVal({
      maintainer: params.maintainerAddress ?? sourceAddress,
      contributor: params.contributorAddress,
      token: params.token.address,
      title: params.title,
      description: params.description ?? "",
      deadline: params.deadline
        ? Math.floor(params.deadline / 1000).toString()
        : null,
      milestones: params.milestones.map((m) => ({
        title: m.title,
        description: m.description ?? "",
        amount: m.amount.toString(),
      })),
    }),
  ];

  const result = await simulateAndSubmit(
    network,
    sourceAddress,
    CONTRACT_ID,
    "initialize",
    args
  );

  // Register this contract in the local registry so getAllEscrows can find it
  registerContractId(CONTRACT_ID, network);

  return { contractAddress: CONTRACT_ID, txHash: result.hash };
}

export async function depositFunds(
  contractAddress: string,
  _amount: bigint,
  network: NetworkType = "testnet"
): Promise<string> {
  const src = await getWalletAddress();
  const r = await simulateAndSubmit(network, src, contractAddress, "deposit", []);
  return r.hash;
}

export async function submitMilestone(
  params: MilestoneSubmitParams,
  network: NetworkType = "testnet"
): Promise<string> {
  const src = await getWalletAddress();
  const args: xdr.ScVal[] = [
    nativeToScVal(parseInt(params.milestoneId), { type: "u32" }),
    nativeToScVal(new TextEncoder().encode(params.proof), { type: "bytes" }),
  ];
  const r = await simulateAndSubmit(
    network,
    src,
    params.contractAddress,
    "submit_milestone",
    args
  );
  return r.hash;
}

export async function approveMilestone(
  contractAddress: string,
  milestoneId: string,
  network: NetworkType = "testnet"
): Promise<string> {
  const src = await getWalletAddress();
  const args: xdr.ScVal[] = [
    nativeToScVal(parseInt(milestoneId), { type: "u32" }),
  ];
  const r = await simulateAndSubmit(network, src, contractAddress, "approve_milestone", args);
  return r.hash;
}

export async function releasePayment(
  contractAddress: string,
  milestoneId: string,
  network: NetworkType = "testnet"
): Promise<string> {
  const src = await getWalletAddress();
  const args: xdr.ScVal[] = [
    nativeToScVal(parseInt(milestoneId), { type: "u32" }),
  ];
  const r = await simulateAndSubmit(network, src, contractAddress, "release_payment", args);
  return r.hash;
}

export async function cancelEscrow(
  contractAddress: string,
  network: NetworkType = "testnet"
): Promise<string> {
  const src = await getWalletAddress();
  const r = await simulateAndSubmit(network, src, contractAddress, "cancel", []);
  return r.hash;
}

export async function refundRemainingFunds(
  contractAddress: string,
  network: NetworkType = "testnet"
): Promise<string> {
  return cancelEscrow(contractAddress, network);
}

export async function getEscrowDetails(
  contractAddress: string,
  network: NetworkType = "testnet"
): Promise<Escrow | null> {
  const raw = await readContract(network, contractAddress, "get_state");
  if (!raw) return null;
  try {
    return parseEscrow(raw as Record<string, unknown>, contractAddress);
  } catch {
    return null;
  }
}

export async function getMilestones(
  contractAddress: string,
  network: NetworkType = "testnet"
): Promise<Milestone[]> {
  const raw = await readContract(network, contractAddress, "get_milestones");
  if (!raw || !Array.isArray(raw)) return [];
  return (raw as Record<string, unknown>[]).map(parseMilestone);
}

export async function getAllEscrows(
  network: NetworkType = "testnet"
): Promise<EscrowSummary[]> {
  if (typeof window === "undefined") return DEMO_ESCROWS;

  const key = `escrow-registry-${network}`;
  const stored = localStorage.getItem(key);
  const ids: string[] = stored ? JSON.parse(stored) : [];

  if (ids.length === 0) return DEMO_ESCROWS;

  const settled = await Promise.allSettled(
    ids.map((id) => getEscrowDetails(id, network))
  );

  const escrows: EscrowSummary[] = [];
  for (const r of settled) {
    if (r.status === "fulfilled" && r.value) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { milestones: _m, description: _d, lockedAmount: _l, ...summary } = r.value;
      escrows.push(summary as EscrowSummary);
    }
  }
  return escrows;
}

export async function getEscrowsByMaintainer(
  address: string,
  network: NetworkType = "testnet"
): Promise<EscrowSummary[]> {
  const all = await getAllEscrows(network);
  return all.filter((e) => e.maintainer === address);
}

export async function getEscrowsByContributor(
  address: string,
  network: NetworkType = "testnet"
): Promise<EscrowSummary[]> {
  const all = await getAllEscrows(network);
  return all.filter((e) => e.contributor === address);
}

export async function getEscrowStats(
  network: NetworkType = "testnet"
): Promise<EscrowStats> {
  const all = await getAllEscrows(network);
  return {
    totalEscrows: all.length,
    totalValueLocked: all.reduce(
      (s, e) => s + (e.totalAmount - e.releasedAmount),
      BigInt(0)
    ),
    completedEscrows: all.filter((e) => e.status === "completed").length,
    activeEscrows: all.filter((e) => e.status === "active").length,
  };
}

export async function getPaymentHistory(
  contractAddress: string,
  network: NetworkType = "testnet"
): Promise<PaymentRecord[]> {
  const milestones = await getMilestones(contractAddress, network);
  return milestones
    .filter((m) => m.status === MilestoneStatus.Paid && m.paidAt)
    .map((m) => ({
      id: `${contractAddress}-${m.id}`,
      milestoneId: m.id,
      milestoneTitle: m.title,
      amount: m.amount,
      txHash: m.txHash,
      timestamp: m.paidAt!,
      recipient: "",
    }));
}

export function registerContractId(
  contractId: string,
  network: NetworkType = "testnet"
): void {
  if (typeof window === "undefined") return;
  const key = `escrow-registry-${network}`;
  const stored = localStorage.getItem(key);
  const ids: string[] = stored ? JSON.parse(stored) : [];
  if (!ids.includes(contractId)) {
    ids.push(contractId);
    localStorage.setItem(key, JSON.stringify(ids));
  }
}

// ─────────────────────────────────────────────
//  Demo escrows (shown with no real contracts)
// ─────────────────────────────────────────────

const DEMO_TOKEN: Token = {
  symbol: "XLM",
  name: "Stellar Lumens",
  address: "native",
  decimals: 7,
  isNative: true,
};

const DEMO_ESCROWS: EscrowSummary[] = [
  {
    id: "demo-001",
    contractAddress: "CDEMO1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCD",
    title: "Open Source Dashboard UI",
    maintainer: "GAHJJJKMOKYE4RVPZEWZTKH5FVI4PA3VL7GK2LFNUBSGBV7MNKZ5GEN",
    contributor: "GBSZBIZS2ENXJIFKKSRN2EVDBNZLYQNQKKDUZK2NKJUUUDJQMZ7JVSP",
    token: DEMO_TOKEN,
    totalAmount: BigInt(1_000_0000000),
    releasedAmount: BigInt(4_000_0000000),
    totalMilestones: 4,
    completedMilestones: 2,
    status: "active",
    createdAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
    deadline: Date.now() + 30 * 24 * 60 * 60 * 1000,
  },
  {
    id: "demo-002",
    contractAddress: "CDEMO2AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCD",
    title: "Stellar SDK Integration",
    maintainer: "GBSZBIZS2ENXJIFKKSRN2EVDBNZLYQNQKKDUZK2NKJUUUDJQMZ7JVSP",
    contributor: "GAHJJJKMOKYE4RVPZEWZTKH5FVI4PA3VL7GK2LFNUBSGBV7MNKZ5GEN",
    token: DEMO_TOKEN,
    totalAmount: BigInt(5_000_0000000),
    releasedAmount: BigInt(5_000_0000000),
    totalMilestones: 3,
    completedMilestones: 3,
    status: "completed",
    createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000,
  },
  {
    id: "demo-003",
    contractAddress: "CDEMO3AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCD",
    title: "Smart Contract Audit",
    maintainer: "GAHJJJKMOKYE4RVPZEWZTKH5FVI4PA3VL7GK2LFNUBSGBV7MNKZ5GEN",
    contributor: "GBSZBIZS2ENXJIFKKSRN2EVDBNZLYQNQKKDUZK2NKJUUUDJQMZ7JVSP",
    token: DEMO_TOKEN,
    totalAmount: BigInt(2_000_0000000),
    releasedAmount: BigInt(0),
    totalMilestones: 2,
    completedMilestones: 0,
    status: "pending",
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    deadline: Date.now() + 14 * 24 * 60 * 60 * 1000,
  },
];
