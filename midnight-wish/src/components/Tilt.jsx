import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

export default function Tilt({ children, className = '', max = 7, glare = true }) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(x, { stiffness: 150, damping: 18 })
  const rotateY = useSpring(y, { stiffness: 150, damping: 18 })

  const move = (e) => {
    if (reduced || e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    const px = (e.clientX - box.left) / box.width
    const py = (e.clientY - box.top) / box.height
    x.set(-(py - 0.5) * max * 2)
    y.set((px - 0.5) * max * 2)
    if (glare) {
      el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`)
      el.style.setProperty('--glare-o', '1')
    }
  }

  const reset = (e) => {
    x.set(0)
    y.set(0)
    if (glare) e.currentTarget.style.setProperty('--glare-o', '0')
  }

  return (
    <motion.div
      className={`tilt-card ${className}`.trim()}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
      {glare && !reduced && <span className="tilt-glare" aria-hidden="true" />}
    </motion.div>
  )
}
