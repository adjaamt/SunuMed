import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

/** Apple Health–inspired surface: white, soft border, calm shadow. */
export function ClinicalSurface({
  className,
  children,
  padding = 'md',
}: {
  className?: string
  children: ReactNode
  padding?: 'none' | 'sm' | 'md' | 'lg'
}) {
  const pad =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-8'
          : 'p-5 md:p-6'

  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_40px_rgba(15,23,42,0.06)]',
        pad,
        className,
      )}
    >
      {children}
    </div>
  )
}
