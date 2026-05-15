export type NetworkType = "testnet" | "mainnet" | "futurenet";

export interface NetworkConfig {
  name: string;
  networkPassphrase: string;
  rpcUrl: string;
  horizonUrl: string;
  explorerUrl: string;
  nativeToken: {
    address: string;
    symbol: string;
    name: string;
    decimals: number;
  };
}

export const NETWORKS: Record<NetworkType, NetworkConfig> = {
  testnet: {
    name: "Testnet",
    networkPassphrase: "Test SDF Network ; September 2015",
    rpcUrl: "https://soroban-testnet.stellar.org",
    horizonUrl: "https://horizon-testnet.stellar.org",
    explorerUrl: "https://stellar.expert/explorer/testnet",
    nativeToken: {
      address: "native",
      symbol: "XLM",
      name: "Stellar Lumens",
      decimals: 7,
    },
  },
  mainnet: {
    name: "Mainnet",
    networkPassphrase: "Public Global Stellar Network ; September 2015",
    rpcUrl: "https://soroban-rpc.stellar.org",
    horizonUrl: "https://horizon.stellar.org",
    explorerUrl: "https://stellar.expert/explorer/public",
    nativeToken: {
      address: "native",
      symbol: "XLM",
      name: "Stellar Lumens",
      decimals: 7,
    },
  },
  futurenet: {
    name: "Futurenet",
    networkPassphrase: "Test SDF Future Network ; October 2022",
    rpcUrl: "https://rpc-futurenet.stellar.org",
    horizonUrl: "https://horizon-futurenet.stellar.org",
    explorerUrl: "https://stellar.expert/explorer/futurenet",
    nativeToken: {
      address: "native",
      symbol: "XLM",
      name: "Stellar Lumens",
      decimals: 7,
    },
  },
};

export const DEFAULT_NETWORK: NetworkType = "testnet";

export function getNetwork(network: NetworkType = DEFAULT_NETWORK): NetworkConfig {
  return NETWORKS[network];
}

export function getExplorerTxUrl(
  txHash: string,
  network: NetworkType = DEFAULT_NETWORK
): string {
  return `${NETWORKS[network].explorerUrl}/tx/${txHash}`;
}

export function getExplorerAccountUrl(
  address: string,
  network: NetworkType = DEFAULT_NETWORK
): string {
  return `${NETWORKS[network].explorerUrl}/account/${address}`;
}

export function getExplorerContractUrl(
  address: string,
  network: NetworkType = DEFAULT_NETWORK
): string {
  return `${NETWORKS[network].explorerUrl}/contract/${address}`;
}

export const SUPPORTED_TOKENS = [
  {
    address: "native",
    symbol: "XLM",
    name: "Stellar Lumens",
    decimals: 7,
    logoUrl: "/tokens/xlm.svg",
  },
  {
    address: "USDC_TESTNET",
    symbol: "USDC",
    name: "USD Coin",
    decimals: 6,
    logoUrl: "/tokens/usdc.svg",
  },
];
