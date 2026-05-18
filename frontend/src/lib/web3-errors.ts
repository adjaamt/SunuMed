export type Web3ErrorKind = 'user_denied' | 'gas' | 'network' | 'unknown'

export function classifyWeb3Error(error: unknown): { kind: Web3ErrorKind; message: string } {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'Transaction failed'

  const lower = msg.toLowerCase()

  if (
    lower.includes('user denied') ||
    lower.includes('user rejected') ||
    lower.includes('rejected the request') ||
    (typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: number }).code === 4001)
  ) {
    return { kind: 'user_denied', message: 'You rejected the request in your wallet.' }
  }

  if (
    lower.includes('insufficient funds') ||
    lower.includes('gas required exceeds') ||
    lower.includes('intrinsic gas too low') ||
    lower.includes('max fee per gas less than block base fee') ||
    lower.includes('out of gas')
  ) {
    return {
      kind: 'gas',
      message: 'Gas or funds issue: add Sepolia ETH or raise the gas limit in your wallet.',
    }
  }

  if (lower.includes('network') || lower.includes('chain') || lower.includes('wrong network')) {
    return { kind: 'network', message: msg }
  }

  return { kind: 'unknown', message: msg }
}
