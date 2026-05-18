import { cn } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function SlideOverPanel({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  widthClassName = 'max-w-lg',
}: {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  widthClassName?: string
}) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close panel"
            className="fixed inset-0 z-[60] bg-slate-900/25 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className={cn(
              'fixed inset-y-0 right-0 z-[70] flex w-full flex-col border-l border-slate-200/90 bg-white shadow-2xl',
              widthClassName,
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
                {subtitle ? (
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{subtitle}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer ? (
              <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-4">{footer}</div>
            ) : null}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
