import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

/** Subtle vertical light beams — low contrast, clinical landing aesthetic. */
export function BackgroundBeams({ className }: { className?: string }) {
  const beams = [12, 28, 44, 61, 78, 88].map((left, i) => (
    <motion.div
      key={left}
      className="absolute top-0 h-[115%] w-px bg-gradient-to-b from-transparent via-emerald-200/25 to-transparent"
      style={{ left: `${left}%` }}
      initial={{ opacity: 0.15 }}
      animate={{ opacity: [0.12, 0.28, 0.12] }}
      transition={{
        duration: 5 + i * 0.35,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: i * 0.4,
      }}
    />
  ))

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,white_55%,transparent)]',
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-slate-50/30" />
      {beams}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.06),transparent)]" />
    </div>
  )
}
