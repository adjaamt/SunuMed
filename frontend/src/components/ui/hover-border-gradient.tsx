import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function HoverBorderGradient({
  children,
  className,
  containerClassName,
  ...props
}: {
  children: ReactNode
  containerClassName?: string
  className?: string
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <div className={cn('group relative inline-flex rounded-xl p-[1.5px]', containerClassName)}>
      <motion.span
        className="absolute inset-0 rounded-xl opacity-80 blur-[0.5px]"
        style={{
          background:
            'conic-gradient(from 180deg at 50% 50%, #10b981 0deg, #34d399 120deg, #0f172a 240deg, #10b981 360deg)',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />
      <span className="absolute inset-[1.5px] rounded-[11px] bg-white" />
      <button
        {...props}
        type="button"
        className={cn(
          'relative z-10 inline-flex items-center justify-center gap-2 rounded-[11px] bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-emerald-500/15 transition group-hover:bg-emerald-50/60',
          className,
        )}
      >
        {children}
      </button>
    </div>
  )
}
