import { ClinicalSurface } from '@/components/ui/clinical-surface'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { ProfileBadge } from '@/components/ui/profile-badge'
import { normalizeMedicalRecord } from '@/lib/ehr-records'
import { useWeb3 } from '@/hooks/useWeb3'
import type { MedicalRecordTuple } from '@/types/ehr'
import { isAddress } from 'ethers'
import { File } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

export function PatientJourneyWorkspace({ setBusy }: { setBusy: (v: boolean) => void }) {
  const { contract, withContract, account } = useWeb3()
  const [records, setRecords] = useState<MedicalRecordTuple[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [grantId, setGrantId] = useState('')
  const [grantMsg, setGrantMsg] = useState<{ type: 'error' | 'success'; text: string; txHash?: string } | null>(null)
  const [viewCid, setViewCid] = useState<string | null>(null)
  const [authorizedClinicians, setAuthorizedClinicians] = useState<string[]>([])

  const load = useCallback(async () => {
    if (!contract || !account) return
    setMsg(null)
    setBusy(true)
    try {
      const res = await withContract((c) => c.getHistory(account))
      if (!res.ok) throw new Error(res.error.message)
      const rows = res.data as unknown[]
      setRecords(rows.map(normalizeMedicalRecord).sort((a, b) => Number(b.time - a.time)))

      const authRes = await withContract((c) => c.getAuthorizedDoctors(account))
      if (authRes.ok) {
        setAuthorizedClinicians(authRes.data as string[])
      } else {
        setAuthorizedClinicians([])
      }
    } catch {
      setRecords([])
      setMsg('We could not load your records right now.')
    } finally {
      setBusy(false)
    }
  }, [contract, account, setBusy, withContract])

  useEffect(() => {
    void load()
  }, [load])

  const grant = async () => {
    setGrantMsg(null)
    if (!isAddress(grantId)) {
      setGrantMsg({ type: 'error', text: 'Enter a valid clinician wallet address.' })
      return
    }
    setBusy(true)
    const res = await withContract((c) => c.grantAccess(grantId))
    setBusy(false)
    if (!res.ok) {
      setGrantMsg({ type: 'error', text: res.error.message })
      return
    }
    const txResponse = res.data as { hash?: string }
    setGrantMsg({ 
      type: 'success', 
      text: 'This clinician can now document visits in your records.',
      txHash: txResponse?.hash
    })
    setGrantId('')
    void load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            My health journey
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
            A chronological view of encounters documented in your SunuMed records.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-emerald-300"
        >
          Refresh records
        </button>
      </div>

      {msg ? (
        <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {msg}
        </div>
      ) : null}

      <ClinicalSurface padding="none">
        <div className="border-b border-slate-100 px-5 py-4 md:px-6">
          <h2 className="text-sm font-semibold text-slate-900">Encounter list</h2>
          <p className="text-xs text-slate-500">{records.length} total encounters</p>
        </div>
        <ul className="divide-y divide-slate-100">
          {records.length === 0 ? (
            <li className="px-5 py-12 text-center text-sm text-slate-600 md:px-6">
              When your care team documents a visit, it will appear here.
            </li>
          ) : (
            records.map((r, idx) => (
              <li key={`${r.time}-${idx}`} className="bg-white px-5 py-5 md:px-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {new Date(Number(r.time) * 1000).toLocaleString()}
                    </p>
                    <p className="text-base font-semibold text-slate-900">{r.diagnosis}</p>
                    <p className="text-sm leading-relaxed text-slate-700">
                      <span className="font-medium text-slate-900">Medications: </span>
                      {r.medications}
                    </p>
                    {r.ipfsHash ? (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setViewCid(r.ipfsHash)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                        >
                          <File className="h-3.5 w-3.5" />
                          View attached document
                        </button>
                      </div>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right sm:pl-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Attending clinician
                    </p>
                    <div className="mt-3 flex justify-end">
                      <ProfileBadge address={r.doctor} size="sm" showAddress />
                    </div>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </ClinicalSurface>

      <ClinicalSurface>
        <h2 className="text-sm font-semibold text-slate-900">Care team access</h2>
        <p className="mt-1 text-sm text-slate-600">
          Authorize a verified clinician's wallet address to document encounters in your records.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-xs font-semibold text-slate-600">
            Clinician wallet address
            <input
              value={grantId}
              onChange={(e) => setGrantId(e.target.value.trim())}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
              placeholder="0x…"
            />
          </label>
          <button
            type="button"
            onClick={() => void grant()}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Authorize clinician
          </button>
        </div>
        {grantMsg ? (
          grantMsg.type === 'error' ? (
            <p className="mt-3 text-sm text-rose-700">{grantMsg.text}</p>
          ) : (
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-950">
              <span>{grantMsg.text}</span>
              {grantMsg.txHash && (
                <a
                  href={`https://sepolia.etherscan.io/tx/${grantMsg.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
                >
                  View on Sepolia Etherscan ↗
                </a>
              )}
            </div>
          )
        ) : null}

        {/* Authorized Clinicians Section */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">Currently authorized clinicians</h3>
          <p className="mt-1 text-xs text-slate-500">
            {authorizedClinicians.length} clinician{authorizedClinicians.length === 1 ? '' : 's'} have write access to your records.
          </p>
          
          {authorizedClinicians.length > 0 && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {authorizedClinicians.map((clinicianAddress) => (
                <div key={clinicianAddress} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex items-center justify-between hover:border-emerald-200 transition-colors">
                  <ProfileBadge address={clinicianAddress} size="sm" showAddress />
                </div>
              ))}
            </div>
          )}
        </div>
      </ClinicalSurface>

      <DocumentViewer 
        cid={viewCid} 
        open={!!viewCid} 
        onClose={() => setViewCid(null)} 
      />
    </div>
  )
}
