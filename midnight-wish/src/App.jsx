import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useMusic } from './hooks/useMusic'
import Background from './components/Background'
import BurstCanvas from './components/BurstCanvas'
import Opening from './components/Opening'
import MusicPlayer from './components/MusicPlayer'
import SectionNav from './components/SectionNav'
import Letter from './components/Letter'
import Memories from './components/Memories'
import Celebration from './components/Celebration'
import Finale from './components/Finale'
import { burst } from './fx/burst'

export default function App() {
  const [phase, setPhase] = useState('opening') // opening -> leaving -> main
  const music = useMusic()
  const reduced = useReducedMotion()
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  const open = (event) => {
    if (phase !== 'opening') return
    music.start() // must run directly inside the tap, or phones block the audio
    const box = event.currentTarget.getBoundingClientRect()
    burst(box.left + box.width / 2, box.top + box.height / 2, 70)
    setPhase('leaving')
    timer.current = setTimeout(() => {
      window.scrollTo(0, 0)
      setPhase('main')
    }, reduced ? 100 : 1300)
  }

  return (
    <>
      <Background />
      <AnimatePresence mode="wait">
        {phase !== 'main' ? (
          <Opening key="opening" leaving={phase === 'leaving'} onOpen={open} />
        ) : (
          <motion.main key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
            <Letter />
            <Memories />
            <Celebration />
            <Finale />
          </motion.main>
        )}
      </AnimatePresence>
      {phase !== 'opening' && <MusicPlayer music={music} />}
      {phase === 'main' && <SectionNav />}
      <BurstCanvas />
    </>
  )
}
