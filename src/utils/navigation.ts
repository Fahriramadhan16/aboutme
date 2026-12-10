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
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (id === 'beranda') {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  } else {
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }
  const heading = target.querySelector<HTMLElement>('h1, h2') ?? target
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
  const nextHash = `#${id}`
  if (window.location.hash !== nextHash) {
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${nextHash}`)
  }
  return true
}
