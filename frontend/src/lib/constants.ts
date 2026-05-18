/** SenegalEHR on Sepolia (Hardhat deployment). Override with VITE_CONTRACT_ADDRESS. */
export const SENEGAL_EHR_ADDRESS =
  (import.meta.env.VITE_CONTRACT_ADDRESS as string | undefined) ??
  '0x0744B037b431b8A84C098C811F0d2F908e5FD395'

export const SEPOLIA_CHAIN_ID = 11155111

export const SEPOLIA_CHAIN_PARAMS = {
  chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
  chainName: 'Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: [import.meta.env.VITE_SEPOLIA_RPC_URL ?? 'https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
} as const
