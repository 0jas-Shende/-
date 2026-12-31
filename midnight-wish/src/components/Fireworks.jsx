import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { fitCanvas } from '../fx/canvas'

const HUES = [325, 345, 270, 25, 290, 42]
const rand = (a, b) => a + Math.random() * (b - a)

export default function Fireworks({ active }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!active || reduced) return
    const canvas = ref.current
    let { ctx, w, h } = fitCanvas(canvas)
    let rockets = []
    let sparks = []
    let flashes = []
    let frame
    let wait = 0
    let last = performance.now()

    const tick = (now) => {
      const dt = Math.min(2.5, (now - last) / 16.7)
      last = now
      // fade previous frame to leave glowing trails
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0,0,0,${Math.min(1, 0.18 * dt)})`
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      wait -= dt
      if (wait <= 0) {
        rockets.push({
          x: rand(w * 0.12, w * 0.88),
          y: h,
          top: rand(h * 0.1, h * 0.44),
          hue: HUES[(Math.random() * HUES.length) | 0],
          dual: Math.random() < 0.45,
        })
        wait = rand(28, 60)
      }
      rockets = rockets.filter((r) => {
        r.y -= 9.5 * dt
        ctx.fillStyle = `hsl(${r.hue} 100% 82%)`
        ctx.fillRect(r.x - 1, r.y, 2.2, 8)
        if (r.y > r.top) return true

        flashes.push({ x: r.x, y: r.y, r: 8, hue: r.hue, life: 1 })
        const n = w < 600 ? 48 : 74
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2
          const v = rand(1.4, 4.6)
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            hue: r.hue + rand(-18, 18),
            life: 1,
            size: rand(1.3, 2.1),
          })
        }
        if (r.dual) {
          const inner = Math.round(n * 0.45)
          const hue2 = (r.hue + 48) % 360
          for (let i = 0; i < inner; i++) {
            const a = (i / inner) * Math.PI * 2
            const v = rand(0.8, 2.3)
            sparks.push({
              x: r.x,
              y: r.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              hue: hue2,
              life: 0.9,
              size: 1.4,
            })
          }
        }
        return false
      })
      flashes = flashes.filter((f) => f.life > 0)
      for (const f of flashes) {
        f.r += 3.2 * dt
        f.life -= 0.08 * dt
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r)
        grad.addColorStop(0, `hsla(${f.hue}, 100%, 88%, ${Math.max(0, f.life * 0.45)})`)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, 7)
        ctx.fill()
      }
      sparks = sparks.filter((s) => s.life > 0)
      for (const s of sparks) {
        s.vx *= 0.975 ** dt
        s.vy = s.vy * 0.975 ** dt + 0.035 * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= 0.0125 * dt
        const twinkle = s.life < 0.35 && Math.random() < 0.35 ? 0.3 : 1
        ctx.fillStyle = `hsla(${s.hue}, 100%, 76%, ${Math.max(0, s.life * twinkle)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, 7)
        ctx.fill()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const onResize = () => ({ ctx, w, h } = fitCanvas(canvas))
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      ctx.clearRect(0, 0, w, h)
    }
  }, [active, reduced])

  return <canvas ref={ref} className="fireworks" aria-hidden="true" />
}
