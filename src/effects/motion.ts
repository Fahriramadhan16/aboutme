type MotionElement = HTMLElement

export function initMotionEffects() {
  if (typeof window === 'undefined') return () => {}

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (reduceMotion.matches) return () => {}

  const lowPower =
    (navigator.hardwareConcurrency || 8) <= 4 ||
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8) <= 2 ||
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

  const revealElements = Array.from(document.querySelectorAll<MotionElement>('[data-reveal]'))
  const parallaxElements = Array.from(document.querySelectorAll<MotionElement>('[data-parallax]'))
  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]')
  const visible = new Set<MotionElement>()
  let frame = 0

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const element = entry.target as MotionElement
      if (entry.isIntersecting) {
        visible.add(element)
        element.classList.add('is-visible')
      } else {
        visible.delete(element)
      }
    })
  }, { rootMargin: '8% 0px -8%' })

  revealElements.forEach((element) => observer.observe(element))
  parallaxElements.forEach((element) => observer.observe(element))

  const update = () => {
    const viewportCenter = window.innerHeight / 2
    visible.forEach((element) => {
      const rect = element.getBoundingClientRect()
      if (!parallaxElements.includes(element)) return
      const speed = Number(element.dataset.parallax || '0')
      const strength = lowPower ? speed * 0.35 : speed
      const offset = (rect.top + rect.height / 2 - viewportCenter) * -strength
      element.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`
    })

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight
      progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
    }
    frame = 0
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
  }
}
