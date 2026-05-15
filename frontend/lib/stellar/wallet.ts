"use client";

export interface WalletInfo {
  address: string;
  network: string;
  isConnected: boolean;
}

export type WalletProvider = "freighter" | "none";

// Freighter wallet integration
// https://docs.freighter.app/

declare global {
  interface Window {
    freighter?: FreighterAPI;
  }
}

interface FreighterAPI {
  getPublicKey: () => Promise<string>;
  isConnected: () => Promise<boolean>;
  getNetwork: () => Promise<string>;
  getNetworkDetails: () => Promise<{
    network: string;
    networkUrl: string;
    networkPassphrase: string;
  }>;
  signTransaction: (
    xdr: string,
    opts?: { network?: string; networkPassphrase?: string; accountToSign?: string }
  ) => Promise<string>;
}

export async function isFreighterInstalled(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  return !!window.freighter;
}

export async function connectFreighter(): Promise<WalletInfo | null> {
  try {
    if (!(await isFreighterInstalled())) {
      throw new Error("Freighter wallet not installed");
    }
    const connected = await window.freighter!.isConnected();
    if (!connected) {
      // Freighter auto-prompts on getPublicKey
    }
    const address = await window.freighter!.getPublicKey();
    const networkDetails = await window.freighter!.getNetworkDetails();
    return {
      address,
      network: networkDetails.network,
      isConnected: true,
    };
  } catch (err) {
    console.error("Failed to connect Freighter:", err);
    return null;
  }
}

export async function disconnectWallet(): Promise<void> {
  // Freighter doesn't expose a disconnect method
  // We just clear our local state
}

export async function getWalletAddress(): Promise<string | null> {
  try {
    if (!(await isFreighterInstalled())) return null;
    const connected = await window.freighter!.isConnected();
    if (!connected) return null;
    return await window.freighter!.getPublicKey();
  } catch {
    return null;
  }
}

export async function signTransaction(
  xdr: string,
  network: string,
  networkPassphrase: string
): Promise<string> {
  if (!(await isFreighterInstalled())) {
    throw new Error("Freighter wallet not installed");
  }
  return window.freighter!.signTransaction(xdr, { network, networkPassphrase });
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 1)}…${address.slice(-chars)}`;
}

export function isValidStellarAddress(address: string): boolean {
  // Basic Stellar address validation (G... accounts are 56 chars)
  return /^G[A-Z2-7]{55}$/.test(address);
}

export function isValidContractAddress(address: string): boolean {
  // Contract addresses start with C
  return /^C[A-Z2-7]{55}$/.test(address);
}
