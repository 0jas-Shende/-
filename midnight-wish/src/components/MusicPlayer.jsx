import { motion } from 'framer-motion'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { config } from '../config'

export default function MusicPlayer({ music }) {
  const { playing, muted, problem, toggle, toggleMute } = music
  const status =
    problem === 'missing' ? 'Song unavailable right now' : problem === 'blocked' ? 'Tap play for music' : null

  return (
    <motion.aside
      className={`player glass ${playing ? 'playing' : ''}`}
      aria-label="Music player"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
    >
      <div className={`vinyl ${playing ? 'spin' : ''}`} aria-hidden="true" />
      <div className="track">
        <span className="track-title">{config.music.title}</span>
        {status ? (
          <span className="track-status" role="status">{status}</span>
        ) : (
          <span className={`equalizer ${playing && !muted ? 'on' : ''}`} aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${-((i * 7) % 11) / 10}s` }} />
            ))}
          </span>
        )}
      </div>
      <button type="button" className="icon-btn" onClick={toggle} aria-label={playing ? 'Pause music' : 'Play music'}>
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
      <button type="button" className="icon-btn" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted}>
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </motion.aside>
  )
}
