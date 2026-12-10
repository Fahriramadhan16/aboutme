import { AudioLines, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useExperience } from '../hooks/useExperience'

export default function MusicControl() {
  const {
    isPlaying,
    isMuted,
    volume,
    audioError,
    togglePlayback,
    toggleMute,
    setVolume,
  } = useExperience()

  return (
    <details className="music-control">
      <summary aria-label="Kontrol musik latar" title="Kontrol musik latar">
        <AudioLines size={16} />
        <span className={`equalizer ${isPlaying ? 'is-playing' : ''}`} aria-hidden="true">
          <i /><i /><i />
        </span>
      </summary>
      <div className="music-popover">
        <div className="music-title">
          <span>Musik latar</span>
          <span>{isPlaying ? 'Diputar' : 'Dijeda'}</span>
        </div>
        <div className="music-actions">
          <button
            type="button"
            className="icon-action"
            onClick={togglePlayback}
            aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            type="button"
            className="icon-action"
            onClick={toggleMute}
            aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan musik'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <label className="volume-control">
            <span className="sr-only">Volume musik</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
            />
          </label>
        </div>
        {audioError && <p className="audio-error" role="status">{audioError}</p>}
      </div>
    </details>
  )
}
