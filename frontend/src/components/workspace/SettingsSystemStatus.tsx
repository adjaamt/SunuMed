import { ClinicalSurface } from '@/components/ui/clinical-surface'
import { ProfileBadge } from '@/components/ui/profile-badge'
import { SENEGAL_EHR_ADDRESS, SEPOLIA_CHAIN_ID } from '@/lib/constants'
import { useWeb3 } from '@/hooks/useWeb3'
import { isAddress } from 'ethers'
import { useState } from 'react'
import { getStaffDirectory, rememberClinician } from '@/lib/staff-directory'

export function SettingsSystemStatus() {
  const { chainId, account, contract, role } = useWeb3()
  const [lookup, setLookup] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  const onRegisterExisting = async () => {
    setMsg(null)
    if (!contract || !isAddress(lookup)) {
      setMsg('Enter a valid clinician identifier.')
      return
    }
    try {
      const ok = (await contract.isDoctor(lookup)) as boolean
      if (!ok) {
        setMsg('This identifier is not marked as a verified clinician in the network.')
        return
      }
      rememberClinician(lookup)
      setMsg('Added to your local staff roster for display.')
      setLookup('')
    } catch {
      setMsg('Unable to verify. Try again.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Settings</h1>
        <p className="mt-1 max-w-xl text-sm text-slate-600">
          System status for your IT team. Day-to-day clinical work stays on the Dashboard and
          Records tabs.
        </p>
      </div>

      <ClinicalSurface>
        <h2 className="text-sm font-semibold text-slate-900">System status</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Network</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {chainId === SEPOLIA_CHAIN_ID ? 'Sepolia (test)' : `Chain ${chainId ?? '—'}`}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Session</dt>
            <dd className="mt-2">
              {account ? <ProfileBadge address={account} size="sm" /> : <span className="text-sm text-slate-500">—</span>}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Medical network endpoint
            </dt>
            <dd className="mt-1 break-all font-mono text-[11px] leading-relaxed text-slate-700">
              {SENEGAL_EHR_ADDRESS}
            </dd>
            <a
              className="mt-2 inline-flex text-xs font-semibold text-emerald-700 hover:text-emerald-900"
              href={`https://sepolia.etherscan.io/address/${SENEGAL_EHR_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
            >
              Open network explorer
            </a>
          </div>
        </dl>
      </ClinicalSurface>

      {role === 'admin' && (
      <ClinicalSurface>
        <h2 className="text-sm font-semibold text-slate-900">Staff roster (this device)</h2>
        <p className="mt-1 text-sm text-slate-600">
          If a clinician was verified outside this workstation, add their wallet address to your local
          roster so they appear in Staff Management. Currently tracking{' '}
          <span className="font-medium">{getStaffDirectory().length}</span> clinicians.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-xs font-semibold text-slate-600">
            Clinician wallet address
            <input
              value={lookup}
              onChange={(e) => setLookup(e.target.value.trim())}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
              placeholder="0x…"
            />
          </label>
          <button
            type="button"
            onClick={() => void onRegisterExisting()}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Add to roster
          </button>
        </div>
        {msg ? <p className="mt-3 text-xs text-slate-700">{msg}</p> : null}
      </ClinicalSurface>
      )}
    </div>
  )
}
