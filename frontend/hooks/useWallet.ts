"use client";

import { useState, useEffect, useCallback } from "react";
import {
  connectFreighter,
  disconnectWallet,
  getWalletAddress,
  isFreighterInstalled,
  WalletInfo,
} from "@/lib/stellar/wallet";
import { NetworkType } from "@/lib/stellar/network";

export interface UseWalletReturn {
  wallet: WalletInfo | null;
  isConnected: boolean;
  isConnecting: boolean;
  isFreighterAvailable: boolean;
  network: NetworkType;
  connect: () => Promise<void>;
  disconnect: () => void;
  error: string | null;
}

export function useWallet(): UseWalletReturn {
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isFreighterAvailable, setIsFreighterAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [network] = useState<NetworkType>("testnet");

  // Check Freighter availability and auto-reconnect
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const available = await isFreighterInstalled();
      if (mounted) setIsFreighterAvailable(available);

      if (available) {
        const address = await getWalletAddress();
        if (address && mounted) {
          setWallet({ address, network: "TESTNET", isConnected: true });
        }
      }
    };

    // Small delay to ensure window.freighter is populated
    const timer = setTimeout(init, 300);
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const info = await connectFreighter();
      if (info) {
        setWallet(info);
      } else {
        setError("Failed to connect. Please unlock Freighter and try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await disconnectWallet();
    setWallet(null);
  }, []);

  return {
    wallet,
    isConnected: !!wallet?.isConnected,
    isConnecting,
    isFreighterAvailable,
    network,
    connect,
    disconnect,
    error,
  };
}
