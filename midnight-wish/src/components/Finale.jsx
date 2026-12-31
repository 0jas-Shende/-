import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { config } from '../config'
import { burst } from '../fx/burst'
import FloatingHearts from './FloatingHearts'

export default function Finale() {
  const c = config.finale
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.35, once: true })
  const [hugs, setHugs] = useState(0)
  const timers = useRef([])
  const answer = useRef(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (hugs === 1) answer.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [hugs])

  const hug = () => {
    setHugs((n) => n + 1)
    const x = window.innerWidth / 2
    const y = window.innerHeight * 0.45
    burst(x, y, 120)
    timers.current.push(setTimeout(() => burst(x, y, 60), 350))
  }

  const show = (delay) => ({
    initial: { opacity: 0, y: 26 },
    animate: inView ? { opacity: 1, y: 0 } : undefined,
    transition: { delay, duration: 1.4, ease: 'easeOut' },
  })

  return (
    <section id="wish" className="section full finale" ref={ref}>
      {inView && <FloatingHearts count={hugs ? 24 : 10} />}
      <motion.div className="heart-stage" {...show(0)}>
        <span className="heart-wave" aria-hidden="true" />
        <span className="heart-wave w2" aria-hidden="true" />
        <svg key={hugs} className={`big-heart ${hugs ? 'pop' : ''}`} viewBox="0 0 100 90" aria-hidden="true">
          <defs>
            <linearGradient id="heart-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffe1d6" />
              <stop offset="0.45" stopColor="#ff6fb0" />
              <stop offset="1" stopColor="#9d6bff" />
            </linearGradient>
          </defs>
          <path fill="url(#heart-fill)" d="M50 86C20 66 4 48 4 29 4 15 15 4 28 4c10 0 18 6 22 14C54 10 62 4 72 4c13 0 24 11 24 25 0 19-16 37-46 57z" />
        </svg>
      </motion.div>
      <motion.p className="wish-lead" {...show(1)}>{c.wishLead}</motion.p>
      <motion.p className="wish" {...show(2.8)}>{c.wish}</motion.p>
      <motion.p className="grateful" {...show(5)}>{c.grateful}</motion.p>
      <motion.div {...show(6.4)}>
        <button type="button" className="cta" onClick={hug}>{hugs ? c.again : c.button}</button>
      </motion.div>
      <div ref={answer} aria-live="polite" className="hug-slot">
        {hugs > 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', delay: 0.3 }}>
            <p className="hug glass">{c.hug}</p>
            {hugs > 1 && (
              <div>
                <span className="hug-count">{hugs}× cosmic hugs sent ✨</span>
              </div>
            )}
            <button type="button" className="link-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{c.replay}</button>
          </motion.div>
        )}
      </div>
    </section>
  )
}
