import { useCallback, useEffect, useRef, useState } from 'react'
import { config } from '../config'

// One <audio> element for the whole visit, so the song never restarts between sections.
export function useMusic() {
  const audio = useRef(null)
  const graph = useRef(null) // Web Audio gain, only where element volume is read-only (iPhone)
  const fade = useRef(0)
  const faded = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [problem, setProblem] = useState(null) // null | 'blocked' | 'missing'

  useEffect(() => {
    const el = new Audio()
    el.loop = true
    el.preload = 'auto'
    el.src = config.music.src
    const onPlaying = () => {
      setPlaying(true)
      setProblem(null)
      if (!faded.current) {
        faded.current = true
        fadeIn()
      }
    }
    const onPause = () => setPlaying(false)
    const onError = () => setProblem('missing')
    const onVisible = () => {
      if (!document.hidden && !el.paused) graph.current?.ctx.resume().catch(() => {})
    }
    el.addEventListener('playing', onPlaying)
    el.addEventListener('pause', onPause)
    el.addEventListener('error', onError)
    document.addEventListener('visibilitychange', onVisible)
    audio.current = el

    function fadeIn() {
      const { volume, fadeInMs } = config.music
      if (graph.current) {
        const { gain, ctx } = graph.current
        gain.gain.cancelScheduledValues(ctx.currentTime)
        gain.gain.setValueAtTime(0, ctx.currentTime)
        gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + fadeInMs / 1000)
        return
      }
      const began = performance.now()
      clearInterval(fade.current)
      fade.current = setInterval(() => {
        const t = Math.min(1, (performance.now() - began) / fadeInMs)
        el.volume = volume * t
        if (t === 1) clearInterval(fade.current)
      }, 50)
    }

    return () => {
      clearInterval(fade.current)
      document.removeEventListener('visibilitychange', onVisible)
      el.removeEventListener('playing', onPlaying)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('error', onError)
      el.pause()
    }
  }, [])

  const play = useCallback(() => {
    const el = audio.current
    if (!el) return
    if (el.error) el.load() // retry after a network failure
    graph.current?.ctx.resume().catch(() => {})
    el.play().catch((err) => {
      if (err.name === 'AbortError') return
      setProblem(err.name === 'NotAllowedError' ? 'blocked' : 'missing')
    })
  }, [])

  const start = useCallback(() => {
    const el = audio.current
    if (!el) return
    el.volume = 0.5
    const volumeWorks = el.volume === 0.5
    el.volume = 0
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!volumeWorks && !graph.current && Ctx) {
      try {
        // lets the song play even with the iPhone silent switch on
        if (navigator.audioSession) navigator.audioSession.type = 'playback'
        const ctx = new Ctx()
        const gain = ctx.createGain()
        gain.gain.value = 0
        ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination)
        graph.current = { ctx, gain }
      } catch {
        /* plays without the fade */
      }
    }
    play()
  }, [play])

  const toggle = useCallback(() => {
    if (audio.current?.paused) play()
    else audio.current?.pause()
  }, [play])

  const toggleMute = useCallback(() => {
    const el = audio.current
    if (!el) return
    el.muted = !el.muted
    setMuted(el.muted)
  }, [])

  return { playing, muted, problem, start, toggle, toggleMute }
}
