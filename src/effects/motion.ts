export const MOTION_CONFIG = {
  revealMargin: '140px 0px -4% 0px',
  lowPowerParallaxScale: 0.35,
  maxProjectParallaxPx: 26,
} as const

type MotionElement = HTMLElement

export function initMotionEffects() {
  if (typeof window === 'undefined') return () => {}

  const root = document.documentElement
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const revealElements = Array.from(document.querySelectorAll<MotionElement>('[data-reveal]'))
  const parallaxElements = Array.from(document.querySelectorAll<MotionElement>('[data-parallax]'))
  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]')
  const timeline = document.querySelector<HTMLElement>('[data-timeline-progress]')

  if (reduceMotion) {
    revealElements.forEach((element) => element.classList.add('is-visible'))
    parallaxElements.forEach((element) => {
      element.style.transform = ''
    })
    if (timeline) timeline.style.setProperty('--timeline-progress', '1')
    return () => {}
  }

  root.classList.add('js-motion-ready')

  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  const lowPower =
    (nav.hardwareConcurrency || 8) <= 4 ||
    (nav.deviceMemory || 8) <= 2 ||
    Boolean(nav.connection?.saveData)

  const visibleParallax = new Set<MotionElement>()
  let frame = 0

  const markVisibleUpToViewport = () => {
    const vh = window.innerHeight || 900
    revealElements.forEach((element) => {
      if (element.classList.contains('is-visible')) return
      const rect = element.getBoundingClientRect()
      if (rect.top <= vh * 1.05) {
        element.classList.add('is-visible')
      }
    })
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const element = entry.target as MotionElement
        if (entry.isIntersecting) {
          if (element.hasAttribute('data-reveal')) {
            element.classList.add('is-visible')
          }
          if (element.hasAttribute('data-parallax')) {
            visibleParallax.add(element)
          }
        } else {
          visibleParallax.delete(element)
        }
      })
    },
    { rootMargin: MOTION_CONFIG.revealMargin, threshold: 0.01 },
  )

  revealElements.forEach((element) => observer.observe(element))
  parallaxElements.forEach((element) => observer.observe(element))
  markVisibleUpToViewport()

  const update = () => {
    frame = 0
    if (document.hidden) return

    markVisibleUpToViewport()

    const vh = window.innerHeight || 900
    const viewportCenter = vh / 2

    visibleParallax.forEach((element) => {
      const rect = element.getBoundingClientRect()
      const speed = Number(element.dataset.parallax || '0')
      const factor = lowPower ? speed * MOTION_CONFIG.lowPowerParallaxScale : speed
      const rawOffset = (rect.top + rect.height / 2 - viewportCenter) * -factor
      const maxPx = element.dataset.parallaxMax
        ? Number(element.dataset.parallaxMax)
        : MOTION_CONFIG.maxProjectParallaxPx
      const clamped = Math.max(-maxPx, Math.min(maxPx, rawOffset))
      element.style.transform = `translate3d(0, ${clamped.toFixed(2)}px, 0)`
    })

    if (progressBar) {
      const max = document.documentElement.scrollHeight - vh
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`
    }

    if (timeline) {
      const rect = timeline.getBoundingClientRect()
      const start = vh * 0.78
      const end = vh * 0.28
      const traveled = start - rect.top
      const total = Math.max(1, rect.height - (end - start) * 0.4)
      const progress = Math.min(1, Math.max(0, traveled / total))
      timeline.style.setProperty('--timeline-progress', progress.toFixed(3))
    }
  }

  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update)
  }

  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate, { passive: true })
  document.addEventListener('visibilitychange', requestUpdate)
  requestUpdate()

  return () => {
    observer.disconnect()
    window.removeEventListener('scroll', requestUpdate)
    window.removeEventListener('resize', requestUpdate)
    document.removeEventListener('visibilitychange', requestUpdate)
    if (frame) window.cancelAnimationFrame(frame)
    parallaxElements.forEach((element) => {
      element.style.transform = ''
    })
  }
}
