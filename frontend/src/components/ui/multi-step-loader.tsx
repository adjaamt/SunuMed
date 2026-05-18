import { cn } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'

export function MultiStepLoader({
  open,
  steps,
  activeIndex,
}: {
  open: boolean
  steps: string[]
  activeIndex: number
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 text-white shadow-2xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300/90">
              SunuMed · Clinical workflow
            </p>
            <h3 className="mt-2 text-lg font-semibold">Processing secure write</h3>
            <ul className="mt-5 space-y-3">
              {steps.map((label, i) => {
                const state = i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'pending'
                return (
                  <li key={label} className="flex items-start gap-3">
                    <span
                      className={cn(
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold',
                        state === 'done' && 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200',
                        state === 'active' &&
                          'border-emerald-300 bg-emerald-500/25 text-white shadow-[0_0_0_1px_rgba(16,185,129,0.35)]',
                        state === 'pending' && 'border-white/10 bg-white/5 text-slate-400',
                      )}
                    >
                      {state === 'done' ? '✓' : state === 'active' ? '●' : i + 1}
                    </span>
                    <div>
                      <p
                        className={cn(
                          'text-sm font-medium leading-snug',
                          state === 'pending' ? 'text-slate-400' : 'text-slate-100',
                        )}
                      >
                        {label}
                      </p>
                      {state === 'active' ? (
                        <motion.div
                          className="mt-2 h-1 overflow-hidden rounded-full bg-white/10"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          <motion.div
                            className="h-full rounded-full bg-emerald-400"
                            initial={{ width: '12%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        </motion.div>
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
