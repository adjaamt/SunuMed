import { BrowserProvider, Contract, formatEther, type Contract as EthersContract, type Eip1193Provider } from 'ethers'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { SEPOLIA_CHAIN_ID, SEPOLIA_CHAIN_PARAMS, SENEGAL_EHR_ADDRESS } from '@/lib/constants'
import { SENEGAL_EHR_ABI } from '@/lib/senegal-ehr-abi'
import { classifyWeb3Error } from '@/lib/web3-errors'
import type { UserRole } from '@/types/ehr'

type Web3Status = 'idle' | 'connecting' | 'ready' | 'wrong_network' | 'no_wallet'

export type ContractCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ReturnType<typeof classifyWeb3Error> }

type EthEvents = {
  on?: (event: 'chainChanged' | 'accountsChanged', handler: (...args: unknown[]) => void) => void
  removeListener?: (
    event: 'chainChanged' | 'accountsChanged',
    handler: (...args: unknown[]) => void,
  ) => void
}

type Web3ContextValue = {
  account: string | null
  chainId: number | null
  status: Web3Status
  role: UserRole
  ethBalance: string
  adminAddress: string | null
  /** Read-only contract (connected provider). */
  contract: EthersContract | null
  provider: BrowserProvider | null
  connect: () => Promise<void>
  disconnect: () => void
  switchToSepolia: () => Promise<void>
  refreshIdentity: () => Promise<void>
  lastError: string | null
  clearLastError: () => void
  withContract: <T,>(fn: (c: EthersContract) => Promise<T>) => Promise<ContractCallResult<T>>
}

const Web3Context = createContext<Web3ContextValue | null>(null)

function getEthereum(): Eip1193Provider | undefined {
  return (globalThis as unknown as { ethereum?: Eip1193Provider }).ethereum
}

function asEthEvents(eth: Eip1193Provider): EthEvents {
  return eth as unknown as EthEvents
}

function resolveRole(account: string, admin: string, doctor: boolean): UserRole {
  if (account.toLowerCase() === admin.toLowerCase()) return 'admin'
  if (doctor) return 'doctor'
  return 'patient'
}

export function Web3ContractProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [status, setStatus] = useState<Web3Status>('idle')
  const [ethBalance, setEthBalance] = useState('0')
  const [adminAddress, setAdminAddress] = useState<string | null>(null)
  const [role, setRole] = useState<UserRole>('unknown')
  const [lastError, setLastError] = useState<string | null>(null)

  const provider = useMemo(() => {
    const eth = getEthereum()
    return eth ? new BrowserProvider(eth) : null
  }, [])

  const readContract = useMemo(() => {
    if (!provider || !account) return null
    return new Contract(SENEGAL_EHR_ADDRESS, SENEGAL_EHR_ABI, provider)
  }, [provider, account])

  const clearLastError = useCallback(() => setLastError(null), [])

  const refreshIdentity = useCallback(async () => {
    if (!provider || !account || chainId !== SEPOLIA_CHAIN_ID) {
      setRole('unknown')
      setAdminAddress(null)
      return
    }
    try {
      const c = new Contract(SENEGAL_EHR_ADDRESS, SENEGAL_EHR_ABI, provider)
      const [admin, isDoc] = await Promise.all([
        c.admin() as Promise<string>,
        c.isDoctor(account) as Promise<boolean>,
      ])
      setAdminAddress(admin)
      setRole(resolveRole(account, admin, Boolean(isDoc)))
    } catch {
      setAdminAddress(null)
      setRole('unknown')
    }
  }, [provider, account, chainId])

  const refreshBalance = useCallback(async () => {
    if (!provider || !account) {
      setEthBalance('0')
      return
    }
    try {
      const bal = await provider.getBalance(account)
      setEthBalance(formatEther(bal))
    } catch {
      setEthBalance('0')
    }
  }, [provider, account])

  const switchToSepolia = useCallback(async () => {
    const eth = getEthereum()
    if (!eth) {
      setLastError('No Ethereum provider found. Install MetaMask.')
      return
    }
    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_PARAMS.chainId }],
      })
    } catch (e: unknown) {
      const err = e as { code?: number }
      if (err?.code === 4902) {
        await eth.request({
          method: 'wallet_addEthereumChain',
          params: [SEPOLIA_CHAIN_PARAMS],
        })
        return
      }
      const { message } = classifyWeb3Error(e)
      setLastError(message)
    }
  }, [])

  useEffect(() => {
    const eth = getEthereum()
    if (!eth) return
    const ev = asEthEvents(eth)
    const onChain = (cid: unknown) =>
      setChainId(Number.parseInt(String(cid).replace(/^0x/i, ''), 16))
    const onAccounts = (accs: unknown) => {
      const list = accs as string[]
      setAccount(list[0] ?? null)
    }
    ev.on?.('chainChanged', onChain)
    ev.on?.('accountsChanged', onAccounts)
    return () => {
      ev.removeListener?.('chainChanged', onChain)
      ev.removeListener?.('accountsChanged', onAccounts)
    }
  }, [])

  useEffect(() => {
    if (!account) {
      setStatus('idle')
      return
    }
    if (chainId !== null && chainId !== SEPOLIA_CHAIN_ID) {
      setStatus('wrong_network')
      return
    }
    if (chainId === SEPOLIA_CHAIN_ID) {
      setStatus('ready')
    }
  }, [account, chainId])

  useEffect(() => {
    if (status === 'ready' && account) {
      void refreshIdentity()
      void refreshBalance()
    }
  }, [status, account, refreshIdentity, refreshBalance])

  const connect = useCallback(async () => {
    const eth = getEthereum()
    if (!eth) {
      setStatus('no_wallet')
      setLastError('MetaMask (or another EIP-1193 wallet) is required.')
      return
    }
    setStatus('connecting')
    clearLastError()
    try {
      const accounts = (await eth.request({ method: 'eth_requestAccounts' })) as string[]
      const addr = accounts[0] ?? null
      setAccount(addr)
      const cidHex = (await eth.request({ method: 'eth_chainId' })) as string
      const cid = Number.parseInt(cidHex, 16)
      setChainId(cid)
      if (cid !== SEPOLIA_CHAIN_ID) {
        setStatus('wrong_network')
        setLastError('Please switch to the Sepolia test network.')
        return
      }
      setStatus('ready')
    } catch (e) {
      const { message } = classifyWeb3Error(e)
      setLastError(message)
      setStatus('idle')
    }
  }, [clearLastError])

  const disconnect = useCallback(() => {
    setAccount(null)
    setChainId(null)
    setStatus('idle')
    setRole('unknown')
    setAdminAddress(null)
    setEthBalance('0')
    clearLastError()
  }, [clearLastError])

  const withContract = useCallback(
    async <T,>(fn: (c: EthersContract) => Promise<T>): Promise<ContractCallResult<T>> => {
      const eth = getEthereum()
      if (!eth || !account) {
        return { ok: false, error: { kind: 'unknown', message: 'Wallet not connected.' } }
      }
      try {
        const browserProvider = new BrowserProvider(eth)
        const signer = await browserProvider.getSigner()
        const c = new Contract(SENEGAL_EHR_ADDRESS, SENEGAL_EHR_ABI, signer)
        const data = await fn(c)
        return { ok: true, data }
      } catch (e) {
        return { ok: false, error: classifyWeb3Error(e) }
      }
    },
    [account],
  )

  const value = useMemo<Web3ContextValue>(
    () => ({
      account,
      chainId,
      status,
      role,
      ethBalance,
      adminAddress,
      contract: readContract,
      provider,
      connect,
      disconnect,
      switchToSepolia,
      refreshIdentity,
      lastError,
      clearLastError,
      withContract,
    }),
    [
      account,
      chainId,
      status,
      role,
      ethBalance,
      adminAddress,
      readContract,
      provider,
      connect,
      disconnect,
      switchToSepolia,
      refreshIdentity,
      lastError,
      clearLastError,
      withContract,
    ],
  )

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>
}

export function useWeb3Context(): Web3ContextValue {
  const ctx = useContext(Web3Context)
  if (!ctx) {
    throw new Error('useWeb3Context must be used within Web3ContractProvider')
  }
  return ctx
}

/** Alias for documentation / assignment wording ("Contract Provider"). */
export { Web3ContractProvider as ContractProvider }

export function shortAddress(addr: string, chars = 4) {
  if (!addr || addr.length < 2 + chars * 2) return addr
  return `${addr.slice(0, 2 + chars)}…${addr.slice(-chars)}`
}
