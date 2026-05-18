import { MedicalWorkspace } from '@/components/workspace/MedicalWorkspace'
import { HeroConnect } from '@/components/hero/HeroConnect'
import { GridBackground } from '@/components/ui/grid-background'
import { SEPOLIA_CHAIN_ID } from '@/lib/constants'
import { useWeb3 } from '@/hooks/useWeb3'
import { Web3ContractProvider } from '@/providers/Web3ContractProvider'

function WrongNetworkCard() {
  const { switchToSepolia, chainId } = useWeb3()
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950 shadow-sm">
      <p className="text-sm font-semibold">Switch to Sepolia</p>
      <p className="mt-2 text-sm text-amber-900/90">
        SunuMed targets the Sepolia test network (chain ID {SEPOLIA_CHAIN_ID}). Your
        wallet is on chain <span className="font-mono">{chainId ?? 'unknown'}</span>.
      </p>
      <button
        type="button"
        onClick={() => void switchToSepolia()}
        className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Switch network in MetaMask
      </button>
    </div>
  )
}

function AppRoutes() {
  const { account, chainId, status } = useWeb3()

  if (!account) {
    return <HeroConnect />
  }

  const onSepolia = chainId === SEPOLIA_CHAIN_ID && status === 'ready'

  if (!onSepolia) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#fbfbfc] px-4 py-12">
        <WrongNetworkCard />
      </div>
    )
  }

  return <MedicalWorkspace />
}

import { ProfileProvider } from '@/providers/ProfileProvider'

export default function App() {
  return (
    <Web3ContractProvider>
      <ProfileProvider>
        <div className="relative min-h-svh bg-white">
          <GridBackground />
          <div className="relative z-10">
            <AppRoutes />
          </div>
        </div>
      </ProfileProvider>
    </Web3ContractProvider>
  )
}
