import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

export function SyncStatusBar({
  visible,
  message = 'Syncing with medical network…',
}: {
  visible: boolean
  message?: string
}) {
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden border-b border-emerald-100/80 bg-gradient-to-r from-emerald-50 via-white to-emerald-50/80"
        >
          <div
            className={cn(
              'flex items-center gap-3 px-4 py-2.5 text-sm text-slate-800 md:px-8',
            )}
          >
            <span
              className="inline-flex h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]"
              aria-hidden
            />
            <p className="font-medium tracking-tight text-slate-800">{message}</p>
            <span className="ml-auto hidden text-xs font-medium text-slate-500 sm:inline">
              Please keep this window open
            </span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
