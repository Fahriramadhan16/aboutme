import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react'
import type { AudioEntry, ExperienceContextValue, Theme, ThemeToggleEvent } from './experience-context'
import { ExperienceContext } from './experience-context'

const audioPlaybackError = 'Musik tidak dapat dimuat. Pastikan berkas audio tersedia, lalu coba lagi.'

function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function readInitialTheme(): Theme {
  const savedTheme = readStorage('whisper-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readInitialVolume() {
  const storedVolume = readStorage('whisper-audio-volume')
  if (storedVolume === null) return 0.15
  const savedVolume = Number(storedVolume)
  return Number.isFinite(savedVolume) ? Math.min(1, Math.max(0, savedVolume)) : 0.15
}

export function ExperienceProvider({ children }: PropsWithChildren) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const [audioEntry, setAudioEntry] = useState<AudioEntry>(() => {
    const savedEntry = readStorage('whisper-audio-entry')
    return savedEntry === 'sound' || savedEntry === 'silent' ? savedEntry : null
  })
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(readStorage('whisper-audio-muted') !== 'false')
  const [volume, setVolumeState] = useState(readInitialVolume)
  const [audioError, setAudioError] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (themeColor) themeColor.content = theme === 'dark' ? '#080c16' : '#f4f6fb'
    try {
      window.localStorage.setItem('whisper-theme', theme)
    } catch (error) {
      console.warn('Theme preference could not be saved.', error)
    }
  }, [theme])

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.volume = volume
    audioRef.current.muted = isMuted
    try {
      window.localStorage.setItem('whisper-audio-volume', String(volume))
      window.localStorage.setItem('whisper-audio-muted', String(isMuted))
    } catch (error) {
      console.warn('Audio preferences could not be saved.', error)
    }
  }, [isMuted, volume])

  const toggleTheme = useCallback((event?: ThemeToggleEvent) => {
    let originX = window.innerWidth - 48
    let originY = 36

    if (event?.clientX && event?.clientY) {
      originX = event.clientX
      originY = event.clientY
    } else if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect()
      originX = rect.left + rect.width / 2
      originY = rect.top + rect.height / 2
    } else {
      const button = document.querySelector<HTMLElement>('.theme-toggle')
      if (button) {
        const rect = button.getBoundingClientRect()
        if (rect.width > 0) {
          originX = rect.left + rect.width / 2
          originY = rect.top + rect.height / 2
        }
      }
    }

    const endRadius = Math.hypot(
      Math.max(originX, window.innerWidth - originX),
      Math.max(originY, window.innerHeight - originY),
    )

    document.documentElement.style.setProperty('--vt-x', `${originX.toFixed(1)}px`)
    document.documentElement.style.setProperty('--vt-y', `${originY.toFixed(1)}px`)
    document.documentElement.style.setProperty('--vt-r', `${endRadius.toFixed(1)}px`)

    const update = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
    const viewDocument = document as Document & {
      startViewTransition?: (callback: () => void) => { ready: Promise<void> }
    }
    if (viewDocument.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      viewDocument.startViewTransition(update)
    } else {
      update()
    }
  }, [])

  const rememberAudioEntry = useCallback((entry: Exclude<AudioEntry, null>) => {
    setAudioEntry(entry)
    try {
      window.localStorage.setItem('whisper-audio-entry', entry)
    } catch (error) {
      console.warn('Audio entry preference could not be saved.', error)
    }
  }, [])

  const enterWithSound = useCallback(async () => {
    rememberAudioEntry('sound')
    setIsMuted(false)
    const audio = audioRef.current
    if (!audio) return
    audio.muted = false
    setAudioError('')
    try {
      await audio.play()
    } catch {
      setAudioError(audioPlaybackError)
    }
  }, [rememberAudioEntry])

  const enterSilently = useCallback(() => {
    rememberAudioEntry('silent')
    setIsMuted(true)
    audioRef.current?.pause()
  }, [rememberAudioEntry])

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    setAudioError('')
    setIsMuted(false)
    audio.muted = false
    void audio.play().catch(() => {
      setAudioError(audioPlaybackError)
    })
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted((current) => !current)
  }, [])

  const setVolume = useCallback((nextVolume: number) => {
    setVolumeState(Math.min(1, Math.max(0, nextVolume)))
  }, [])

  const value = useMemo<ExperienceContextValue>(
    () => ({
      theme,
      toggleTheme,
      audioEntry,
      enterWithSound,
      enterSilently,
      isPlaying,
      isMuted,
      volume,
      audioError,
      togglePlayback,
      toggleMute,
      setVolume,
    }),
    [
      theme,
      toggleTheme,
      audioEntry,
      enterWithSound,
      enterSilently,
      isPlaying,
      isMuted,
      volume,
      audioError,
      togglePlayback,
      toggleMute,
      setVolume,
    ],
  )

  return (
    <ExperienceContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/ambient-instrumental.mp3`}
        loop={true}
        preload="none"
        onPlay={() => {
          setIsPlaying(true)
          setAudioError('')
        }}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false)
          setAudioError(audioPlaybackError)
        }}
      />
    </ExperienceContext.Provider>
  )
}
