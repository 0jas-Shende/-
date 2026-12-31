import { motion } from 'framer-motion'
import { config } from '../config'
import FloatingHearts from './FloatingHearts'

const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 1.2, ease: 'easeOut' },
})

export default function Opening({ leaving, onOpen }) {
  const { title, subtitle, button } = config.opening
  return (
    <motion.section className="opening" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <motion.div
        className="opening-inner"
        animate={leaving ? { opacity: 0, scale: 1.15 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: 'easeInOut' }}
      >
        <motion.div className="moon-stage" aria-hidden="true" {...rise(0)}>
          <div className="moon-aura" />
          <div className="moon-ring" />
          <div className="moon-ring-inner" />
          <div className="moon" />
        </motion.div>
        <motion.div className="eyebrow-pill" {...rise(0.2)}>
          <span className="eyebrow-dot" aria-hidden="true" />
          <span>Midnight Keepsake</span>
        </motion.div>
        <motion.h1 {...rise(0.45)}>{title}</motion.h1>
        <motion.p {...rise(1.1)}>{subtitle}</motion.p>
        <motion.div {...rise(1.75)}>
          <button type="button" className="cta" onClick={onOpen} disabled={leaving}>{button}</button>
        </motion.div>
      </motion.div>
      {leaving && (
        <>
          <motion.div
            className="bloom"
            aria-hidden="true"
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 3.2, opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
          <motion.div
            className="bloom-ring"
            aria-hidden="true"
            initial={{ scale: 0.1, opacity: 0.85 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ duration: 1.35, ease: 'easeOut' }}
          />
          <FloatingHearts count={24} />
        </>
      )}
    </motion.section>
  )
}
