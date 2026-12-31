import { useEffect, useMemo, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { config } from '../config'
import Reveal from './Reveal'
import Tilt from './Tilt'

// split by visible characters so emoji are never cut in half
const chars = (text) =>
  typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter().segment(text), (s) => s.segment)
    : Array.from(text)

export default function Letter() {
  const { heading, paragraphs, skip } = config.letter
  const split = useMemo(() => paragraphs.map(chars), [paragraphs])
  const total = split.reduce((n, p) => n + p.length, 0)
  const reduced = useReducedMotion()
  const paper = useRef(null)
  const inView = useInView(paper, { amount: 0.25 })
  const [typed, setTyped] = useState(0)
  const done = reduced || typed >= total
  const progress = total ? Math.min(100, Math.round(((reduced ? total : typed) / total) * 100)) : 100

  useEffect(() => {
    if (!inView || done) return
    const id = setTimeout(() => setTyped((n) => n + 1), 32)
    return () => clearTimeout(id)
  }, [inView, typed, done])

  let remaining = reduced ? total : typed
  return (
    <section id="letter" className="section">
      <Reveal className="section-head">
        <h2>{heading}</h2>
        <div className="star-divider" aria-hidden="true"><span />✦<span /></div>
      </Reveal>
      <Reveal delay={0.2} className="letter-wrap">
        <Tilt className="letter glass" max={3}>
          <span className="letter-corner tl" aria-hidden="true" />
          <span className="letter-corner tr" aria-hidden="true" />
          <span className="letter-corner bl" aria-hidden="true" />
          <span className="letter-corner br" aria-hidden="true" />
          <div className="letter-seal" aria-hidden="true">
            <Sparkles size={13} />
            <span>For You</span>
          </div>
          <div ref={paper}>
            {split.map((letters, i) => {
              const shown = Math.max(0, Math.min(letters.length, remaining))
              const caret = !done && remaining >= 0 && remaining < letters.length
              remaining -= letters.length
              return (
                <p key={i} className={i === 0 ? 'salutation' : ''}>
                  <span className="sr-only">{paragraphs[i]}</span>
                  <span aria-hidden="true">
                    {letters.slice(0, shown).join('')}
                    {caret && <span className="caret" />}
                    <span className="unseen">{letters.slice(shown).join('')}</span>
                  </span>
                </p>
              )
            })}
          </div>
          <div className="letter-progress" aria-hidden="true">
            <div className="letter-progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </Tilt>
        {!done && (
          <button type="button" className="link-btn" onClick={() => setTyped(total)}>{skip}</button>
        )}
      </Reveal>
    </section>
  )
}
