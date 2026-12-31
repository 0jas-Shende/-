import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { config } from '../config'
import { photos } from '../photos'
import Reveal from './Reveal'
import Tilt from './Tilt'

const useMedia = (query) => {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatch(list.matches)
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return match
}

function Carousel() {
  const [[index, dir], setSlide] = useState([0, 1])
  const go = (step) => setSlide(([i]) => [(i + step + photos.length) % photos.length, step])
  const goTo = (target) => setSlide(([i]) => [target, target >= i ? 1 : -1])
  const photo = photos[index]

  useEffect(() => {
    // preload neighbours so swipes never show a blank frame
    for (const step of [1, -1]) new Image().src = photos[(index + step + photos.length) % photos.length].src
  }, [index])

  return (
    <div className="carousel" aria-roledescription="carousel">
      <Tilt className="frame" max={5}>
        <div className="viewport">
          <AnimatePresence initial={false} custom={dir}>
            <motion.img
              key={index}
              src={photo.src}
              alt={photo.caption || `Photo ${index + 1}`}
              custom={dir}
              variants={{
                enter: (d) => ({ opacity: 0, x: d * 70, scale: 1.06, rotateY: d * 10 }),
                center: { opacity: 1, x: 0, scale: 1, rotateY: 0 },
                exit: (d) => ({ opacity: 0, x: d * -70, scale: 0.95, rotateY: d * -10 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              draggable={false}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) go(1)
                else if (info.offset.x > 50) go(-1)
              }}
            />
          </AnimatePresence>
        </div>
        <p className="caption" aria-live="polite">{photo.caption}</p>
      </Tilt>
      <div className="controls">
        <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
        <span className="counter">{index + 1} / {photos.length}</span>
        <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={20} /></button>
      </div>
      <div className="carousel-dots" role="tablist" aria-label="Choose memory">
        {photos.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Memory ${i + 1}`}
            className={`carousel-dot ${i === index ? 'active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  )
}

function Grid() {
  return (
    <div className="gallery-grid" style={{ '--cols': photos.length % 4 === 0 ? 4 : 3 }}>
      {photos.map((photo, i) => (
        <Reveal key={photo.src} delay={(i % 3) * 0.15}>
          <Tilt>
            <figure className="frame floating" style={{ animationDelay: `${-i * 1.3}s` }}>
              <div className="viewport">
                <img src={photo.src} alt={photo.caption || `Photo ${i + 1}`} loading="lazy" />
              </div>
              <figcaption className="caption">{photo.caption}</figcaption>
            </figure>
          </Tilt>
        </Reveal>
      ))}
    </div>
  )
}

export default function Memories() {
  const wide = useMedia('(min-width: 900px)')
  return (
    <section id="memories" className="section">
      <Reveal className="section-head">
        <h2>{config.memories.heading}</h2>
        <div className="star-divider" aria-hidden="true"><span />✦<span /></div>
        <p className="sub">{config.memories.subheading}</p>
      </Reveal>
      {wide ? <Grid /> : <Reveal className="carousel-wrap"><Carousel /></Reveal>}
    </section>
  )
}
