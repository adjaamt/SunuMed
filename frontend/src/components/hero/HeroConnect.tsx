import { BackgroundBeams } from '@/components/ui/background-beams'
import { TextGenerateEffect } from '@/components/ui/text-generate-effect'
import { SEPOLIA_CHAIN_ID } from '@/lib/constants'
import { useWeb3 } from '@/hooks/useWeb3'
import { cn } from '@/lib/utils'
import { Shield, Stethoscope, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'

type InjectedEthereum = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
  on?: (event: 'chainChanged', handler: (...args: unknown[]) => void) => void
  removeListener?: (event: 'chainChanged', handler: (...args: unknown[]) => void) => void
}

function getEthereum(): InjectedEthereum | undefined {
  return (globalThis as unknown as { ethereum?: InjectedEthereum }).ethereum
}

export function HeroConnect() {
  const { connect, status, switchToSepolia, lastError, clearLastError, chainId } = useWeb3()
  const [detectedChain, setDetectedChain] = useState<number | null>(null)

  useEffect(() => {
    const eth = getEthereum()
    if (!eth) return
    const read = () => {
      void eth
        .request({ method: 'eth_chainId' })
        .then((hex) => setDetectedChain(Number.parseInt(String(hex).replace(/^0x/i, ''), 16)))
        .catch(() => setDetectedChain(null))
    }
    read()
    const onChain = (cid: unknown) =>
      setDetectedChain(Number.parseInt(String(cid).replace(/^0x/i, ''), 16))
    eth.on?.('chainChanged', onChain)
    return () => {
      eth.removeListener?.('chainChanged', onChain)
    }
  }, [])

  const effectiveChain = chainId ?? detectedChain
  const wrongNetwork =
    effectiveChain !== null && effectiveChain !== undefined && effectiveChain !== SEPOLIA_CHAIN_ID

  return (
    <div className="relative z-10 min-h-svh bg-[#fafafa]">
      <BackgroundBeams className="z-0" />

      {wrongNetwork ? (
        <div
          className="fixed right-4 top-4 z-50 max-w-[min(100%-2rem,20rem)] rounded-xl border border-amber-200/90 bg-white/95 p-3 shadow-lg shadow-slate-900/5 backdrop-blur-md sm:right-6 sm:top-6"
          role="status"
        >
          <p className="text-xs font-semibold text-amber-950">Network update needed</p>
          <p className="mt-1 text-[11px] leading-snug text-amber-900/90">
            Switch to the supported test network to use SunuMed.
          </p>
          <button
            type="button"
            onClick={() => void switchToSepolia()}
            className="mt-2 w-full rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Switch network
          </button>
        </div>
      ) : null}

      <section className="relative z-10 flex min-h-[88vh] flex-col items-center justify-center px-4 pb-16 pt-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/15">
            <Stethoscope className="h-7 w-7" aria-hidden />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            SunuMed | Decentralized Health Platform
          </p>
          <TextGenerateEffect
            words="SunuMed — Secure, Decentralized Health Records"
            className="mt-2"
          />
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
            Access your medical records securely and privately using blockchain technology.
          </p>

          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:justify-center">
            <button
              type="button"
              onClick={() => void connect()}
              disabled={status === 'connecting'}
              className={cn(
                'rounded-xl bg-emerald-600 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60',
                'ring-1 ring-emerald-600/20',
              )}
            >
              {status === 'connecting' ? 'Connecting…' : 'Connect MetaMask'}
            </button>
            {wrongNetwork ? (
              <button
                type="button"
                onClick={() => void switchToSepolia()}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                Switch to Sepolia
              </button>
            ) : null}
          </div>

          {lastError ? (
            <div className="mt-8 w-full max-w-lg rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-sm text-rose-900">
              <div className="flex items-start justify-between gap-3">
                <p>{lastError}</p>
                <button
                  type="button"
                  className="shrink-0 text-xs font-semibold text-rose-800 underline"
                  onClick={clearLastError}
                >
                  Dismiss
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section
        className="relative z-10 border-t border-slate-200/60 bg-white/80 px-4 py-16 backdrop-blur-sm sm:px-6 sm:py-20"
        aria-labelledby="sunumed-features-heading"
      >
        <div className="mx-auto max-w-5xl">
          <h2
            id="sunumed-features-heading"
            className="text-center text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
          >
            Why SunuMed
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-slate-600">
            Built for trust, clarity, and patient-centered care.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-10">
            <article className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-700 ring-1 ring-slate-100">
                <UserRound className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Patient-owned</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                You decide who sees your data.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100/80">
                <Stethoscope className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Doctor-verified</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Authentic records from certified clinicians.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-700 ring-1 ring-slate-100">
                <Shield className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Blockchain secure</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Immutable and encrypted storage.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}
