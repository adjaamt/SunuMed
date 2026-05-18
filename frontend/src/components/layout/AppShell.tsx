import { useWeb3 } from '@/hooks/useWeb3'
import { cn } from '@/lib/utils'
import { ProfileBadge } from '@/components/ui/profile-badge'
import {
  ClipboardList,
  LayoutDashboard,
  Menu,
  Settings,
  Stethoscope,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useState } from 'react'

export type AppNavTab = 'dashboard' | 'records' | 'settings'

const tabIcon: Record<AppNavTab, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  records: ClipboardList,
  settings: Settings,
}

export function AppShell({
  children,
  activeTab,
  onTabChange,
  recordsLabel,
}: {
  children: ReactNode
  activeTab: AppNavTab
  onTabChange: (t: AppNavTab) => void
  recordsLabel: string
}) {
  const { disconnect, account } = useWeb3()
  const [mobileOpen, setMobileOpen] = useState(false)

  const items: { id: AppNavTab; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'records', label: recordsLabel },
    { id: 'settings', label: 'Settings' },
  ]

  const NavButton = ({
    id,
    label,
    collapsed = false,
  }: {
    id: AppNavTab
    label: string
    collapsed?: boolean
  }) => {
    const Icon = tabIcon[id]
    const active = activeTab === id
    return (
      <button
        type="button"
        onClick={() => {
          onTabChange(id)
          setMobileOpen(false)
        }}
        className={cn(
          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition',
          active
            ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-100'
            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900',
          collapsed && 'justify-center px-0',
        )}
      >
        <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-emerald-700' : 'text-slate-500')} />
        {!collapsed ? <span>{label}</span> : null}
      </button>
    )
  }

  return (
    <div className="relative flex min-h-svh w-full bg-[#fbfbfc] text-slate-900">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-slate-200/80 bg-white transition-transform md:static md:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Stethoscope className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-semibold leading-none tracking-tight">SunuMed</p>
              <p className="text-[11px] text-slate-500">Clinical workspace</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {items.map((item) => (
            <NavButton key={item.id} id={item.id} label={item.label} />
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-100 bg-white p-3">
          <p className="truncate px-1 text-xs text-slate-500 mb-1.5">Signed in</p>
          <div className="px-1">
            {account ? <ProfileBadge address={account} size="sm" showAddress /> : <p className="text-sm font-medium text-slate-900">—</p>}
          </div>
          <button
            type="button"
            onClick={() => {
              disconnect()
              setMobileOpen(false)
            }}
            className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-slate-300"
          >
            Sign out
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close menu overlay"
            className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-[1px] md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur md:h-16 md:px-8">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {items.find((i) => i.id === activeTab)?.label ?? 'SunuMed'}
            </p>
            <p className="truncate text-xs text-slate-500">Secure health record workspace</p>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="hidden border-t border-slate-200/80 bg-white/90 px-8 py-3 text-center text-[11px] text-slate-500 md:block">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            Medical network session active · clinical data may sync when you save changes
          </span>
        </footer>
      </div>

      {/* Mobile navigation dock */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex items-stretch justify-around border-t border-slate-200/90 bg-white/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_30px_rgba(15,23,42,0.06)] md:hidden"
        aria-label="Primary"
      >
        {items.map((item) => {
          const Icon = tabIcon[item.id]
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold',
                active ? 'text-emerald-800' : 'text-slate-500',
              )}
            >
              <Icon className={cn('h-5 w-5', active ? 'text-emerald-700' : 'text-slate-400')} />
              <span className="truncate">{item.id === 'records' ? recordsLabel : item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
