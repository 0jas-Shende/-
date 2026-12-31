import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { onBurst } from '../fx/burst'
import { fitCanvas, heartPath } from '../fx/canvas'

const COLORS = ['#ff7ab8', '#ffb3d9', '#c4a1ff', '#f3c1ad', '#ffffff']

export default function BurstCanvas() {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = ref.current
    let { ctx, w, h } = fitCanvas(canvas)
    let parts = []
    let frame = 0
    let last = 0

    const tick = (now) => {
      const dt = Math.min(2.5, (now - last) / 16.7)
      last = now
      ctx.clearRect(0, 0, w, h)
      parts = parts.filter((p) => p.life > 0 && p.y < h + 30)
      for (const p of parts) {
        p.vx *= 0.985 ** dt
        p.vy = p.vy * 0.985 ** dt + p.g * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.spin * dt
        p.life -= p.decay * dt
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2))
        ctx.fillStyle = p.color
        if (p.kind === 'hearts') heartPath(ctx, p.x, p.y, p.size)
        else {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, (p.size / 2) * Math.cos(p.rot * 2))
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
      frame = parts.length ? requestAnimationFrame(tick) : 0
    }

    const off = onBurst(({ x, y, count, kind }) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 2 + Math.random() * (kind === 'hearts' ? 9 : 11)
        parts.push({
          kind, x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'hearts' ? 2 : 5),
          g: kind === 'hearts' ? 0.06 : 0.14,
          size: 5 + Math.random() * 8,
          rot: Math.random() * 6,
          spin: (Math.random() - 0.5) * 0.3,
          life: 1,
          decay: 0.005 + Math.random() * 0.006,
          color: COLORS[i % COLORS.length],
        })
      }
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    })
    const onResize = () => ({ ctx, w, h } = fitCanvas(canvas))
    window.addEventListener('resize', onResize)
    return () => {
      off()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [reduced])

  return <canvas ref={ref} className="burst-canvas" aria-hidden="true" />
}
