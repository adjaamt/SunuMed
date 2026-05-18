import { cn } from '@/lib/utils'
import { motion, useAnimation } from 'framer-motion'
import { useEffect } from 'react'

export function TextGenerateEffect({
  words,
  className,
  filter = true,
  duration = 0.35,
}: {
  words: string
  className?: string
  filter?: boolean
  duration?: number
}) {
  const controls = useAnimation()
  const parts = words.split(' ')

  useEffect(() => {
    void controls.start('visible')
  }, [controls, words])

  return (
    <div className={cn('font-bold text-slate-900', className)}>
      <div className="mt-4 flex flex-wrap gap-x-2 gap-y-2">
        {parts.map((word, idx) => (
          <motion.span
            key={`${word}-${idx}`}
            initial="hidden"
            animate={controls}
            variants={{
              hidden: { opacity: 0, y: 10, filter: filter ? 'blur(8px)' : 'none' },
              visible: {
                opacity: 1,
                y: 0,
                filter: filter ? 'blur(0px)' : 'none',
              },
            }}
            transition={{
              duration,
              delay: idx * 0.12,
            }}
            className="inline-block text-balance text-3xl tracking-tight sm:text-4xl md:text-5xl"
          >
            {word}
          </motion.span>
        ))}
      </div>
    </div>
  )
}
