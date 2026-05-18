import { ClinicalSurface } from '@/components/ui/clinical-surface'
import { SlideOverPanel } from '@/components/ui/slide-over-panel'
import { FileUploader } from '@/components/ui/file-uploader'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { ProfileBadge } from '@/components/ui/profile-badge'
import { normalizeMedicalRecord } from '@/lib/ehr-records'
import { useWeb3 } from '@/hooks/useWeb3'
import type { MedicalRecordTuple } from '@/types/ehr'
import { isAddress } from 'ethers'
import { Search, Stethoscope, File } from 'lucide-react'
import { useState } from 'react'

const RECENT_PATIENTS_KEY = 'sunumed_recent_patients'
const MAX_RECENT = 5

function getRecentPatients(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_PATIENTS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveRecentPatient(address: string) {
  const lower = address.toLowerCase()
  const recent = getRecentPatients().filter(a => a !== lower)
  recent.unshift(lower)
  localStorage.setItem(RECENT_PATIENTS_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)))
}

export function DoctorRecordsWorkspace({ setBusy }: { setBusy: (v: boolean) => void }) {
  const { contract, withContract } = useWeb3()
  const [patientId, setPatientId] = useState('')
  const [activePatient, setActivePatient] = useState<string | null>(null)
  const [records, setRecords] = useState<MedicalRecordTuple[]>([])
  const [lookupMsg, setLookupMsg] = useState<string | null>(null)
  const [slideOpen, setSlideOpen] = useState(false)
  const [diag, setDiag] = useState('')
  const [meds, setMeds] = useState('')
  const [attachmentRef, setAttachmentRef] = useState('')
  const [formMsg, setFormMsg] = useState<string | null>(null)
  const [banner, setBanner] = useState<{ message: string; txHash?: string } | null>(null)
  const [viewCid, setViewCid] = useState<string | null>(null)
  const [recentPatients, setRecentPatients] = useState<string[]>(getRecentPatients())

  const openChart = async () => {
    setLookupMsg(null)
    setBanner(null)
    setRecords([])
    if (!contract || !isAddress(patientId)) {
      setLookupMsg('Enter a valid patient wallet address.')
      return
    }
    setBusy(true)
    try {
      const res = await withContract((c) => c.getHistory(patientId))
      if (!res.ok) throw new Error(res.error.message)
      const rows = res.data as unknown[]
      setRecords(rows.map(normalizeMedicalRecord))
      setActivePatient(patientId)
      setLookupMsg(null)
      saveRecentPatient(patientId)
      setRecentPatients(getRecentPatients())
    } catch {
      setLookupMsg(
        'Unable to load records. Confirm the patient wallet address and that the patient has granted you access.',
      )
      setActivePatient(null)
    } finally {
      setBusy(false)
    }
  }

  const saveConsultation = async () => {
    setFormMsg(null)
    const pid = activePatient
    if (!pid || !isAddress(pid)) {
      setFormMsg('Look up a patient before documenting a visit.')
      return
    }
    if (!diag.trim() || !meds.trim() || !attachmentRef.trim()) {
      setFormMsg('Please complete diagnosis, medications, and chart attachment reference.')
      return
    }
    setBusy(true)
    const res = await withContract((c) =>
      c.addRecord(pid, diag.trim(), meds.trim(), attachmentRef.trim()),
    )
    setBusy(false)
    if (!res.ok) {
      setFormMsg(res.error.message)
      return
    }
    
    const txResponse = res.data as { hash?: string }
    setBanner({ 
      message: 'Consultation saved to the patient\'s records.', 
      txHash: txResponse?.hash 
    })
    setDiag('')
    setMeds('')
    setAttachmentRef('')
    setSlideOpen(false)
    if (contract && patientId.toLowerCase() === pid.toLowerCase()) {
      try {
        const res = await withContract((c) => c.getHistory(pid))
        if (res.ok) {
          const rows = res.data as unknown[]
          setRecords(rows.map(normalizeMedicalRecord))
        }
      } catch {
        /* ignore refresh errors */
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          Patient lookup
        </h1>
        <p className="mt-1 max-w-xl text-sm text-slate-600">
          Search by patient wallet address to review authorized encounters and document a new
          consultation.
        </p>
      </div>

      <ClinicalSurface>
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Patient wallet address
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={patientId}
              onChange={(e) => setPatientId(e.target.value.trim())}
              placeholder="0x…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/40 py-3 pl-10 pr-3 font-mono text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <button
            type="button"
            onClick={() => void openChart()}
            id="doctor-view-records-btn"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            View records
          </button>
        </div>
        {lookupMsg ? <p className="mt-3 text-sm text-rose-700">{lookupMsg}</p> : null}
        {activePatient ? (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2 block">Active patient</span>
            <ProfileBadge address={activePatient} size="md" showAddress />
          </div>
        ) : null}

        {/* Recent patients */}
        {!activePatient && recentPatients.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">Recent patients</h3>
            <div className="flex flex-wrap gap-2">
              {recentPatients.map((addr) => (
                <button
                  key={addr}
                  type="button"
                  onClick={() => {
                    setPatientId(addr)
                    // Auto-trigger lookup
                    setTimeout(() => {
                      const el = document.getElementById('doctor-view-records-btn')
                      el?.click()
                    }, 50)
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all"
                >
                  <ProfileBadge address={addr} size="sm" showAddress />
                </button>
              ))}
            </div>
          </div>
        )}
      </ClinicalSurface>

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
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Encounter timeline</h2>
            <p className="text-xs text-slate-500">
              {records.length
                ? `${records.length} encounter${records.length === 1 ? '' : 's'}`
                : 'No encounters loaded'}
            </p>
          </div>
          <button
            type="button"
            disabled={!activePatient}
            onClick={() => {
              setFormMsg(null)
              setSlideOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-900 shadow-sm hover:border-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Stethoscope className="h-4 w-4" aria-hidden />
            New consultation
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 md:px-6">Date</th>
                <th className="px-5 py-3 md:px-6">Provider</th>
                <th className="px-5 py-3 md:px-6">Diagnosis</th>
                <th className="px-5 py-3 md:px-6">Medications</th>
                <th className="px-5 py-3 md:px-6">Attachment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-600 md:px-6">
                    Look up a patient to view their encounter history.
                  </td>
                </tr>
              ) : (
                [...records]
                  .sort((a, b) => Number(b.time - a.time))
                  .map((r, idx) => (
                    <tr key={`${r.time}-${idx}`} className="bg-white hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-700 md:px-6">
                        {new Date(Number(r.time) * 1000).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 md:px-6">
                        <ProfileBadge address={r.doctor} size="sm" showAddress />
                      </td>
                      <td className="max-w-[220px] px-5 py-3 text-sm text-slate-900 md:px-6">
                        {r.diagnosis}
                      </td>
                      <td className="max-w-[220px] px-5 py-3 text-sm text-slate-700 md:px-6">
                        {r.medications}
                      </td>
                      <td className="px-5 py-3 md:px-6">
                        {r.ipfsHash ? (
                          <button
                            type="button"
                            onClick={() => setViewCid(r.ipfsHash)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                          >
                            <File className="h-3.5 w-3.5" />
                            View File
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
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
        title="New consultation"
        subtitle="Document this encounter for the active patient records. Attachments should reference your organization’s clinical document store."
        widthClassName="max-w-xl"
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
              onClick={() => void saveConsultation()}
            >
              Save consultation
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-100">
            <span className="font-semibold text-slate-800 block mb-2">Patient</span>
            {activePatient ? <ProfileBadge address={activePatient} size="sm" showAddress /> : <p className="font-mono text-[11px] text-slate-800">—</p>}
          </div>
          <label className="block text-xs font-semibold text-slate-600">
            Diagnosis
            <textarea
              value={diag}
              onChange={(e) => setDiag(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Medications
            <textarea
              value={meds}
              onChange={(e) => setMeds(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
            />
          </label>
          <div className="block">
            <span className="text-xs font-semibold text-slate-600 mb-1 block">Chart attachment reference</span>
            <FileUploader 
              onUploadSuccess={(cid) => setAttachmentRef(cid)} 
              onUploadError={(err) => setFormMsg(err)}
            />
          </div>
          {formMsg ? <p className="text-sm text-rose-700">{formMsg}</p> : null}
        </div>
      </SlideOverPanel>

      <DocumentViewer 
        cid={viewCid} 
        open={!!viewCid} 
        onClose={() => setViewCid(null)} 
      />
    </div>
  )
}
