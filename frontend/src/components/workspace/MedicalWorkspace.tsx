import { SyncStatusBar } from '@/components/ui/sync-status-bar'
import { AppShell, type AppNavTab } from '@/components/layout/AppShell'
import { AdminStaffWorkspace } from '@/components/workspace/AdminStaffWorkspace'
import { DashboardHome } from '@/components/workspace/DashboardHome'
import { DoctorRecordsWorkspace } from '@/components/workspace/DoctorRecordsWorkspace'
import { PatientJourneyWorkspace } from '@/components/workspace/PatientJourneyWorkspace'
import { SettingsSystemStatus } from '@/components/workspace/SettingsSystemStatus'
import { useWeb3 } from '@/hooks/useWeb3'
import { ClinicalSurface } from '@/components/ui/clinical-surface'
import { useMemo, useState } from 'react'

export function MedicalWorkspace() {
  const { role } = useWeb3()
  const [tab, setTab] = useState<AppNavTab>('records')
  const [syncing, setSyncing] = useState(false)

  const recordsLabel = useMemo(() => {
    if (role === 'admin') return 'Staff'
    if (role === 'doctor') return 'Patients'
    if (role === 'patient') return 'My records'
    return 'Records'
  }, [role])

  const recordsPanel =
    role === 'admin' ? (
      <AdminStaffWorkspace setBusy={setSyncing} />
    ) : role === 'doctor' ? (
      <DoctorRecordsWorkspace setBusy={setSyncing} />
    ) : role === 'patient' ? (
      <PatientJourneyWorkspace setBusy={setSyncing} />
    ) : (
      <ClinicalSurface className="max-w-xl">
        <p className="text-sm font-medium text-slate-900">Workspace unavailable</p>
        <p className="mt-2 text-sm text-slate-600">
          We could not determine your clinical role. Please reconnect with an authorized account.
        </p>
      </ClinicalSurface>
    )

  return (
    <AppShell activeTab={tab} onTabChange={setTab} recordsLabel={recordsLabel}>
      <SyncStatusBar visible={syncing} />
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-8">
        {tab === 'dashboard' ? <DashboardHome role={role} onNavigate={setTab} /> : null}
        {tab === 'records' ? recordsPanel : null}
        {tab === 'settings' ? <SettingsSystemStatus /> : null}
      </div>
    </AppShell>
  )
}
