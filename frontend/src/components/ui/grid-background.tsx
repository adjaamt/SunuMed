import { cn } from '@/lib/utils'

/**
 * Very light grid — no animated “blobs” so the UI stays clinical and calm.
 * Use `BackgroundBeams` on the landing page for extra depth if needed.
 */
export function GridBackground({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#fafafa]',
        className,
      )}
    >
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgb(148 163 184 / 0.35) 1px, transparent 1px),
            linear-gradient(to bottom, rgb(148 163 184 / 0.35) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-white via-white to-slate-50/40" />
    </div>
  )
}
