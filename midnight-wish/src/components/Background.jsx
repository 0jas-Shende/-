import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { fitCanvas } from '../fx/canvas'

const rand = (a, b) => a + Math.random() * (b - a)
const STAR_COLORS = ['#ffffff', '#ffd9ec', '#d7c3ff', '#f7d59c']

export default function Background() {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    let ctx, w, h, stars, motes, frame, shooting
    let sparkles = []
    let lastWidth = 0
    let lastSparkle = 0

    const setup = () => {
      ;({ ctx, w, h } = fitCanvas(canvas))
      if (w !== lastWidth) {
        lastWidth = w
        const count = Math.min(240, Math.round((w * h) / 4200))
        stars = Array.from({ length: count }, (_, i) => ({
          x: rand(0, w),
          y: rand(0, h),
          r: rand(0.35, 1.65),
          depth: (i % 3) + 1,
          phase: rand(0, 7),
          color: STAR_COLORS[i % STAR_COLORS.length],
          glint: i % 13 === 0,
        }))
        motes = Array.from({ length: 28 }, (_, i) => ({
          x: rand(0, w),
          y: rand(0, h),
          r: rand(1, 3.2),
          v: rand(0.08, 0.3),
          phase: rand(0, 7),
          color: i % 3 === 0 ? '#c7adff' : '#ff9fcf',
        }))
      }
    }

    const draw = (time = 0) => {
      const t = time / 1000
      ctx.clearRect(0, 0, w, h)
      const scroll = reduced ? 0 : window.scrollY
      for (const s of stars) {
        const y = (((s.y - scroll * 0.04 * s.depth) % h) + h) % h
        const alpha = 0.32 + 0.68 * Math.abs(Math.sin(t * 0.85 + s.phase))
        ctx.globalAlpha = alpha
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, y, s.r, 0, 7)
        ctx.fill()
        if (s.glint && alpha > 0.78) {
          const arm = s.r * 3.8
          ctx.globalAlpha = (alpha - 0.78) * 2.2
          ctx.strokeStyle = s.color
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(s.x - arm, y)
          ctx.lineTo(s.x + arm, y)
          ctx.moveTo(s.x, y - arm)
          ctx.lineTo(s.x, y + arm)
          ctx.stroke()
        }
      }
      for (const m of motes) {
        if (!reduced) m.y = m.y < -10 ? h + 10 : m.y - m.v
        const x = m.x + Math.sin(t * 0.5 + m.phase) * 14
        ctx.fillStyle = m.color
        for (const [scale, alpha] of [[3.2, 0.11], [1, 0.72]]) {
          ctx.globalAlpha = alpha
          ctx.beginPath()
          ctx.arc(x, m.y, m.r * scale, 0, 7)
          ctx.fill()
        }
      }
      if (!reduced) {
        if (sparkles.length) {
          sparkles = sparkles.filter((p) => p.life > 0)
          for (const p of sparkles) {
            p.x += p.vx
            p.y += p.vy
            p.life -= 0.032
            const r = Math.max(0.1, p.r * p.life)
            ctx.globalAlpha = Math.max(0, p.life * 0.85)
            ctx.fillStyle = p.color
            ctx.beginPath()
            ctx.arc(p.x, p.y, r, 0, 7)
            ctx.fill()
          }
        }
        if (!shooting && Math.random() < 0.0045) {
          shooting = { x: rand(w * 0.3, w), y: rand(0, h * 0.4), life: 1 }
        }
        if (shooting) {
          const s = shooting
          const g = ctx.createLinearGradient(s.x, s.y, s.x + 110, s.y - 55)
          g.addColorStop(0, 'rgba(255,248,253,0.95)')
          g.addColorStop(0.4, 'rgba(255,140,195,0.6)')
          g.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.globalAlpha = s.life
          ctx.strokeStyle = g
          ctx.lineWidth = 1.8
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(s.x + 110, s.y - 55)
          ctx.stroke()
          ctx.fillStyle = '#fff8fd'
          ctx.beginPath()
          ctx.arc(s.x, s.y, 2.2, 0, 7)
          ctx.fill()
          s.x -= 8.5
          s.y += 4.25
          s.life -= 0.017
          if (s.life <= 0) shooting = null
        }
        frame = requestAnimationFrame(draw)
      }
      ctx.globalAlpha = 1
    }

    const onPointerMove = (e) => {
      if (reduced || e.pointerType !== 'mouse') return
      const now = performance.now()
      if (now - lastSparkle < 36) return
      lastSparkle = now
      sparkles.push({
        x: e.clientX + rand(-6, 6),
        y: e.clientY + rand(-6, 6),
        vx: rand(-0.4, 0.4),
        vy: rand(-0.6, 0.2),
        r: rand(1.4, 2.8),
        life: 1,
        color: STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0],
      })
      if (sparkles.length > 32) sparkles.shift()
    }

    const onResize = () => {
      cancelAnimationFrame(frame)
      setup()
      draw(performance.now())
    }
    onResize()
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [reduced])

  return (
    <div className="sky" aria-hidden="true">
      <div className="aurora" />
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="cloud c3" />
      <canvas ref={ref} />
    </div>
  )
}
