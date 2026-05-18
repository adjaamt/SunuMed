import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

export function BentoGrid({
  className,
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        'mx-auto grid max-w-7xl grid-cols-1 gap-4 md:auto-rows-[18rem] md:grid-cols-6',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function BentoGridItem({
  className,
  id,
  title,
  description,
  header,
  children,
}: {
  className?: string
  id?: string
  title?: string | ReactNode
  description?: string | ReactNode
  header?: ReactNode
  children?: ReactNode
}) {
  return (
    <div
      id={id}
      className={cn(
        'group/bento relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-clinical backdrop-blur-sm transition hover:border-emerald-300/60 hover:shadow-lg md:shadow-clinical',
        className,
      )}
    >
      {header}
      <div className="transition duration-200 group-hover/bento:translate-x-1">
        {title ? (
          <div className="mb-2 font-sans text-lg font-semibold tracking-tight text-slate-900">
            {title}
          </div>
        ) : null}
        {description ? (
          <div className="max-w-[52ch] font-sans text-sm leading-relaxed text-slate-600">
            {description}
          </div>
        ) : null}
      </div>
      <div className="mt-4 flex-1">{children}</div>
    </div>
  )
}
