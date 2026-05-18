import confetti, { type Options } from 'canvas-confetti'

export function fireClinicalConfetti() {
  const count = 140
  const defaults: Options = { origin: { y: 0.72 }, ticks: 220, gravity: 0.9, scalar: 0.95 }

  const fire = (particleRatio: number, opts: Options) => {
    void confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    })
  }

  fire(0.25, { spread: 26, startVelocity: 55, colors: ['#10b981', '#34d399', '#ecfdf5'] })
  fire(0.2, { spread: 60, colors: ['#0f172a', '#10b981', '#a7f3d0'] })
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.85, colors: ['#10b981', '#059669'] })
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.1, colors: ['#ecfdf5'] })
  fire(0.1, { spread: 120, startVelocity: 45, colors: ['#0f172a', '#10b981'] })
}
