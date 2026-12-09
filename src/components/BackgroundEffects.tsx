import { useEffect, useRef } from 'react'

export default function BackgroundEffects() {
  const lightRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onMove = (event: PointerEvent) => {
      if (lightRef.current) {
        lightRef.current.style.transform = `translate(${event.clientX - 180}px, ${event.clientY - 180}px)`
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest('input, textarea, button, a, [role="dialog"]')) return
      const ripple = document.createElement('span')
      ripple.className = 'background-ripple'
      ripple.style.left = `${event.clientX}px`
      ripple.style.top = `${event.clientY}px`
      rootRef.current?.appendChild(ripple)
      ripple.addEventListener('animationend', () => ripple.remove())
    }
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  return (
    <div ref={rootRef} className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="ambient-orb ambient-orb-one" />
      <div className="ambient-orb ambient-orb-two" />
      <div ref={lightRef} className="cursor-light" />
      <div className="noise-overlay" />
    </div>
  )
}
