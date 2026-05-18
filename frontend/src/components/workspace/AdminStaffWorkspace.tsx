import { ClinicalSurface } from '@/components/ui/clinical-surface'
import { SlideOverPanel } from '@/components/ui/slide-over-panel'
import { fireClinicalConfetti } from '@/components/ui/clinical-confetti'
import { ProfileBadge } from '@/components/ui/profile-badge'
import { getStaffDirectory, rememberClinician, removeClinicianFromDirectory } from '@/lib/staff-directory'
import { useWeb3 } from '@/hooks/useWeb3'
import { useProfile } from '@/providers/ProfileProvider'
import { isAddress } from 'ethers'
import { UserPlus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

type Row = { address: string; verified: boolean | null }

export function AdminStaffWorkspace({ setBusy }: { setBusy: (v: boolean) => void }) {
  const { contract, withContract, refreshIdentity } = useWeb3()
  const { getProfile } = useProfile()
  const [rows, setRows] = useState<Row[]>([])
  const [slideOpen, setSlideOpen] = useState(false)
  const [newId, setNewId] = useState('')
  const [formMsg, setFormMsg] = useState<string | null>(null)
  const [banner, setBanner] = useState<{ message: string; txHash?: string } | null>(null)

  const refreshRows = useCallback(async () => {
    const addrs = getStaffDirectory()
    if (!contract || addrs.length === 0) {
      setRows([])
      return
    }
    const next: Row[] = []
    for (const a of addrs) {
      try {
        const verified = (await contract.isDoctor(a)) as boolean
        next.push({ address: a, verified })
      } catch {
        next.push({ address: a, verified: null })
      }
    }
    setRows(next)
  }, [contract])

  useEffect(() => {
    void refreshRows()
  }, [refreshRows])

  const verifyClinician = async () => {
    setFormMsg(null)
    if (!isAddress(newId)) {
      setFormMsg('Enter a valid wallet address.')
      return
    }
    setBusy(true)
    const res = await withContract((c) => c.addDoctor(newId))
    setBusy(false)
    if (!res.ok) {
      setFormMsg(res.error.message)
      return
    }
    rememberClinician(newId)
    fireClinicalConfetti()
    const txResponse = res.data as { hash?: string }
    const clinicianName = getProfile(newId).name
    setBanner({
      message: `${clinicianName} has been verified as a clinician.`,
      txHash: txResponse?.hash
    })
    setNewId('')
    setSlideOpen(false)
    await refreshIdentity()
    await refreshRows()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Staff management
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
            Verify clinicians who may document care in SunuMed. The roster below reflects this
            workstation and successful verifications.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void refreshRows()}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-emerald-300"
          >
            Refresh roster
          </button>
          <button
            type="button"
            onClick={() => {
              setFormMsg(null)
              setNewId('')
              setSlideOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <UserPlus className="h-4 w-4" aria-hidden />
            Verify new clinician
          </button>
        </div>
      </div>

      {banner ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-950">
          <span>{banner.message}</span>
          {banner.txHash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${banner.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
            >
              View on Sepolia Etherscan ↗
            </a>
          )}
        </div>
      ) : null}

      <ClinicalSurface padding="none">
        <div className="border-b border-slate-100 px-5 py-4 md:px-6">
          <h2 className="text-sm font-semibold text-slate-900">Verified clinicians</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {rows.length ? `${rows.length} in roster` : 'No clinicians in your roster yet.'}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 md:px-6">Clinician</th>
                <th className="px-5 py-3 md:px-6">Status</th>
                <th className="px-5 py-3 text-right md:px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-sm text-slate-600 md:px-6">
                    Verified clinicians will appear here. Use{' '}
                    <span className="font-medium">Verify new clinician</span> to add someone to the
                    medical network, or import an existing ID from Settings.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.address} className="bg-white hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 md:px-6">
                      <ProfileBadge address={r.address} size="sm" showAddress />
                    </td>
                    <td className="px-5 py-3.5 md:px-6">
                      {r.verified === true ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-100">
                          Verified
                        </span>
                      ) : r.verified === false ? (
                        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-100">
                          Pending verification
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Unknown</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right md:px-6">
                      <button
                        type="button"
                        className="text-xs font-semibold text-slate-600 underline-offset-2 hover:text-rose-700 hover:underline"
                        onClick={() => {
                          removeClinicianFromDirectory(r.address)
                          void refreshRows()
                        }}
                      >
                        Remove from roster
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </ClinicalSurface>

      <SlideOverPanel
        open={slideOpen}
        onClose={() => setSlideOpen(false)}
        title="Verify new clinician"
        subtitle="Enter the wallet address of the clinician you have independently validated. This grants documentation privileges on the blockchain network."
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => setSlideOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              onClick={() => void verifyClinician()}
            >
              Complete verification
            </button>
          </div>
        }
      >
        <label className="block text-xs font-semibold text-slate-600">
          Clinician wallet address
          <input
            value={newId}
            onChange={(e) => setNewId(e.target.value.trim())}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
            placeholder="0x…"
          />
        </label>
        {formMsg ? <p className="mt-3 text-sm text-rose-700">{formMsg}</p> : null}
      </SlideOverPanel>
    </div>
  )
}
