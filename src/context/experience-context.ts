import { createContext } from 'react'

export type Theme = 'dark' | 'light'
export type AudioEntry = 'sound' | 'silent' | null

export type ExperienceContextValue = {
  theme: Theme
  toggleTheme: () => void
  audioEntry: AudioEntry
  enterWithSound: () => Promise<void>
  enterSilently: () => void
  isPlaying: boolean
  isMuted: boolean
  volume: number
  audioError: string
  togglePlayback: () => void
  toggleMute: () => void
  setVolume: (volume: number) => void
}

export const ExperienceContext = createContext<ExperienceContextValue | null>(null)
