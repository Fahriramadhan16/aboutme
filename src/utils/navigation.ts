export const SECTION_NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda', href: '#beranda' },
  { id: 'keahlian', label: 'Keahlian', href: '#keahlian' },
  { id: 'proyek', label: 'Proyek', href: '#proyek' },
  { id: 'pengalaman', label: 'Pengalaman', href: '#pengalaman' },
  { id: 'tentang', label: 'Tentang', href: '#tentang' },
  { id: 'kontak', label: 'Kontak', href: '#kontak' },
] as const

export function scrollToPortfolioSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return false
  target.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-visible'))
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const behavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth'
  if (id === 'beranda') {
    window.scrollTo({ top: 0, behavior })
  } else {
    const targetTop = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 88)
    window.scrollTo({ top: targetTop, behavior })
  }
  const heading = target.querySelector<HTMLElement>('h1, h2') ?? target
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
  const nextHash = `#${id}`
  if (window.location.hash !== nextHash) {
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${nextHash}`)
  }
  window.dispatchEvent(new CustomEvent('portfolio:section-target', { detail: id }))
  return true
}
