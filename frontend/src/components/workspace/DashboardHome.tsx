import { ClinicalSurface } from '@/components/ui/clinical-surface'
import { ProfileBadge } from '@/components/ui/profile-badge'
import { useWeb3 } from '@/hooks/useWeb3'
import type { UserRole } from '@/types/ehr'
import { Activity, ClipboardList, ShieldCheck, Stethoscope, UserPlus, Users } from 'lucide-react'

function roleTitle(role: UserRole) {
  if (role === 'admin') return 'Administrator'
  if (role === 'doctor') return 'Clinician'
  if (role === 'patient') return 'Patient'
  return 'Guest'
}

function roleGreeting(role: UserRole) {
  if (role === 'admin')
    return 'Manage your clinical network. Verify new clinicians and oversee the medical platform.'
  if (role === 'doctor')
    return 'Look up patients, review their records, and document consultations securely.'
  if (role === 'patient')
    return 'View your health journey, manage your care team, and access your medical documents.'
  return 'Connect your identity to access the platform.'
}

type QuickAction = { label: string; description: string; icon: typeof Activity; tab: 'records' | 'settings' }

function getQuickActions(role: UserRole): QuickAction[] {
  if (role === 'admin') return [
    { label: 'Verify a clinician', description: 'Add a new doctor to the medical network', icon: UserPlus, tab: 'records' },
    { label: 'System status', description: 'Check network health and configuration', icon: Activity, tab: 'settings' },
  ]
  if (role === 'doctor') return [
    { label: 'Look up a patient', description: 'Search for a patient and review their encounters', icon: ClipboardList, tab: 'records' },
    { label: 'System status', description: 'View network and session details', icon: Activity, tab: 'settings' },
  ]
  if (role === 'patient') return [
    { label: 'My health records', description: 'View your encounters and medical documents', icon: ClipboardList, tab: 'records' },
    { label: 'Manage care team', description: 'Authorize clinicians to access your records', icon: Users, tab: 'records' },
  ]
  return []
}

function getRoleIcon(role: UserRole) {
  if (role === 'admin') return ShieldCheck
  if (role === 'doctor') return Stethoscope
  return Users
}

export function DashboardHome({ role, onNavigate }: { role: UserRole; onNavigate?: (tab: 'records' | 'settings') => void }) {
  const { account, ethBalance } = useWeb3()
  const Icon = getRoleIcon(role)
  const actions = getQuickActions(role)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          Welcome back
        </h1>
        <p className="mt-1 max-w-xl text-sm text-slate-600">
          {roleGreeting(role)}
        </p>
      </div>

      {/* Identity Card */}
      <ClinicalSurface className="max-w-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
            <Icon className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Signed in as {roleTitle(role)}
            </p>
            <div className="mt-2">
              {account ? <ProfileBadge address={account} size="lg" showAddress /> : <p className="text-sm text-slate-500">—</p>}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-50/90 p-3 ring-1 ring-slate-100">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Network</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">Sepolia Testnet</p>
          </div>
          <div className="rounded-xl bg-slate-50/90 p-3 ring-1 ring-slate-100">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Balance</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {Number(ethBalance).toFixed(4)} ETH
            </p>
          </div>
        </div>
      </ClinicalSurface>

      {/* Quick Actions */}
      {actions.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Quick actions</h2>
          <div className="grid gap-3 sm:grid-cols-2 max-w-2xl">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => onNavigate?.(action.tab)}
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600 ring-1 ring-slate-100 transition group-hover:bg-emerald-50 group-hover:text-emerald-700 group-hover:ring-emerald-100">
                  <action.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{action.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{action.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
