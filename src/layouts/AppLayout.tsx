import type { PropsWithChildren } from 'react'
import { MotionConfig } from 'framer-motion'
import BackgroundEffects from '../components/BackgroundEffects'
import { ExperienceProvider } from '../context/ExperienceContext'

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <ExperienceProvider>
      <MotionConfig reducedMotion="user">
        <BackgroundEffects />
        {children}
      </MotionConfig>
    </ExperienceProvider>
  )
}
