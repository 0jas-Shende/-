import { useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { config } from '../config'
import { burst } from '../fx/burst'
import Fireworks from './Fireworks'
import FloatingHearts from './FloatingHearts'
import Reveal from './Reveal'

export default function Celebration() {
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.4 })
  const celebrated = useRef(false)
  const { title, emoji, subtitle } = config.celebration
  const digits = String(config.year).split('')

  useEffect(() => {
    if (!inView || celebrated.current) return
    celebrated.current = true
    burst(window.innerWidth * 0.15, window.innerHeight * 0.45, 70, 'confetti')
    burst(window.innerWidth * 0.85, window.innerHeight * 0.45, 70, 'confetti')
  }, [inView])

  return (
    <section id="celebration" className="section full" ref={ref}>
      <Fireworks active={inView} />
      {inView && <FloatingHearts count={16} />}
      <Reveal className="section-head">
        <div className="eyebrow-pill" aria-hidden="true">
          <span className="eyebrow-dot" />
          <span>Midnight Celebration</span>
        </div>
        <h2 className="celebrate-title">
          <span className="glow">{title}</span> <span className="emoji">{emoji}</span>
        </h2>
        <p className="sub big">{subtitle}</p>
      </Reveal>
      <div className="year-wrap">
        <div className="year-aura" aria-hidden="true" />
        <div className="year" role="img" aria-label={String(config.year)}>
          {digits.map((digit, i) => (
            <span className="digit" key={i} aria-hidden="true">
              <motion.span
                className="reel"
                initial={{ y: '0em' }}
                animate={inView ? { y: `-${10 + Number(digit)}em` } : undefined}
                transition={{ duration: 2 + i * 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {Array.from({ length: 20 }, (_, n) => <span key={n}>{n % 10}</span>)}
              </motion.span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
