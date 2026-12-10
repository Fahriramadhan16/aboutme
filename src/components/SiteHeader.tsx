import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, LogOut, Menu, Moon, Sun, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { appConfig } from '../config/app'
import { useExperience } from '../hooks/useExperience'
import { supabase } from '../services/supabase'
import MusicControl from './MusicControl'
import { SECTION_NAV_ITEMS, scrollToPortfolioSection } from '../utils/navigation'

type Props = { isAdmin: boolean }

export default function SiteHeader({ isAdmin }: Props) {
  const location = useLocation()
  const navigate = useNavigate()
  const isPortfolioRoute = location.pathname === '/' || SECTION_NAV_ITEMS.some((item) => `/${item.id}` === location.pathname) || location.pathname === '/kontak-feedback'
  const { theme, toggleTheme } = useExperience()
  const [menuOpen, setMenuOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [activeSection, setActiveSection] = useState('beranda')
  const [signingOut, setSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [lensStyle, setLensStyle] = useState({ left: 0, width: 0, opacity: 0 })

  const lastScroll = useRef(0)
  const targetLockRef = useRef<{ id: string; until: number } | null>(null)
  const menuRef = useRef<HTMLElement>(null)
  const navLinksRef = useRef<HTMLDivElement>(null)
  const toggleBtnRef = useRef<HTMLButtonElement>(null)

  // Scrollspy & header compact/auto-hide
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY
      setCompact(next > 20)
      if (!menuOpen) {
        if (next > 160 && next > lastScroll.current + 6) setHidden(true)
        else if (next < lastScroll.current - 6 || next <= 120) setHidden(false)
      } else {
        setHidden(false)
      }
      lastScroll.current = next
      if (isPortfolioRoute && next < 90) {
        const lock = targetLockRef.current
        if (!lock || Date.now() > lock.until) {
          setActiveSection('beranda')
        }
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [isPortfolioRoute, menuOpen])

  useEffect(() => {
    if (!isPortfolioRoute) return
    const sections = SECTION_NAV_ITEMS
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!sections.length) return

    const visibleRatios = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        })
        if (window.scrollY < 90) {
          const lock = targetLockRef.current
          if (!lock || Date.now() > lock.until) {
            setActiveSection('beranda')
          }
          return
        }
        const lock = targetLockRef.current
        if (lock && Date.now() < lock.until) return
        let bestId = ''
        let bestScore = 0
        sections.forEach((sec) => {
          const ratio = visibleRatios.get(sec.id) ?? 0
          if (ratio > bestScore) {
            bestScore = ratio
            bestId = sec.id
          }
        })
        if (bestId) {
          setActiveSection(bestId)
        } else {
          // Fallback based on viewport top proximity
          let closest = 'beranda'
          sections.forEach((sec) => {
            if (sec.getBoundingClientRect().top <= 200) closest = sec.id
          })
          setActiveSection(closest)
        }
      },
      { rootMargin: '-18% 0px -52% 0px', threshold: [0, 0.15, 0.35, 0.6, 0.85] },
    )

    sections.forEach((section) => observer.observe(section))
    const onSectionTarget = (event: Event) => {
      const targetId = (event as CustomEvent<string>).detail
      if (targetId) {
        targetLockRef.current = { id: targetId, until: Date.now() + 850 }
        setActiveSection(targetId)
      }
    }
    window.addEventListener('portfolio:section-target', onSectionTarget)
    return () => {
      observer.disconnect()
      window.removeEventListener('portfolio:section-target', onSectionTarget)
    }
  }, [isPortfolioRoute, location.pathname])

  // Sliding active lens indicator
  const updateLens = useCallback(() => {
    const container = navLinksRef.current
    if (!container) return
    const activeEl = container.querySelector<HTMLElement>('a.active')
    if (!activeEl || activeEl.offsetWidth === 0) {
      setLensStyle((prev) => ({ ...prev, opacity: 0 }))
      return
    }
    setLensStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      opacity: 1,
    })
  }, [])

  useLayoutEffect(() => {
    updateLens()
  }, [activeSection, location.pathname, menuOpen, updateLens])

  useEffect(() => {
    const onResize = () => updateLens()
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [updateLens])

  // Mobile drawer accessibility: focus trap, ESC, body scroll lock
  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus()
    }, 30)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleBtnRef.current?.focus()
        return
      }
      if (event.key === 'Tab' && menuRef.current) {
        const controls = Array.from(
          menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary, input'),
        ).filter((el) => el.offsetParent !== null)
        if (!controls.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  // Close mobile drawer on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const handleSectionClick = (event: React.MouseEvent<HTMLElement>, id: string) => {
    event.preventDefault()
    setMenuOpen(false)
    if (isPortfolioRoute) {
      setActiveSection(id)
      scrollToPortfolioSection(id)
    } else {
      navigate('/', { state: { scrollTo: id } })
    }
  }

  const signOut = async () => {
    if (!supabase) {
      setLogoutError('Supabase belum dikonfigurasi.')
      return
    }
    setSigningOut(true)
    setLogoutError('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Gagal keluar dari sesi admin.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header
      className={`site-header ${compact ? 'is-compact' : ''} ${hidden ? 'is-hidden' : ''} ${menuOpen ? 'is-menu-open' : ''}`}
      onFocus={() => setHidden(false)}
    >
      <span className="scroll-progress" data-scroll-progress aria-hidden="true" />
      <Link
        to="/"
        className="brand-mark"
        aria-label="Fahri Ramadhan, kembali ke atas beranda"
        onClick={(event) => handleSectionClick(event, 'beranda')}
      >
        <span className="brand-monogram" aria-hidden="true">FR</span>
        <span className="brand-name">Fahri Ramadhan</span>
      </Link>

      <button
        ref={toggleBtnRef}
        type="button"
        className="menu-toggle"
        aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
        aria-expanded={menuOpen}
        aria-controls="main-nav-drawer"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      <nav
        id="main-nav-drawer"
        ref={menuRef}
        className={`header-actions ${menuOpen ? 'is-open' : ''}`}
        aria-label="Navigasi utama"
      >
        <div className="header-nav-links" ref={navLinksRef}>
          <span
            className="nav-active-lens"
            aria-hidden="true"
            style={{
              transform: `translate3d(${lensStyle.left}px, 0, 0)`,
              width: `${lensStyle.width}px`,
              opacity: lensStyle.opacity,
            }}
          />
          {SECTION_NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={isPortfolioRoute && activeSection === item.id ? 'active' : ''}
              onClick={(event) => handleSectionClick(event, item.id)}
            >
              {item.label}
            </a>
          ))}
          <NavLink
            to="/gallery"
            className={({ isActive }) => (isActive ? 'active' : '')}
            onClick={() => setMenuOpen(false)}
          >
            Gallery
          </NavLink>
        </div>

        <div className="header-right-cluster">
          <a
            href="#kontak-feedback"
            className="header-cta-pill"
            onClick={(event) => handleSectionClick(event, 'kontak-feedback')}
          >
            Kirim Saran <ArrowUpRight size={14} />
          </a>

          <div className="header-tools">
            <MusicControl />
            <button
              type="button"
              className="theme-toggle"
              onClick={(event) => toggleTheme(event)}
              aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          {isAdmin && (
            <button type="button" className="header-logout" onClick={() => void signOut()} disabled={signingOut}>
              <LogOut size={14} />
              <span>{signingOut ? 'Keluar…' : 'Keluar'}</span>
            </button>
          )}

          <NavLink
            to={isAdmin ? appConfig.dashboardRoute : appConfig.adminRoute}
            className={({ isActive }) => `header-admin-pill ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {isAdmin ? 'Dashboard' : 'Admin'}
          </NavLink>
        </div>
      </nav>
      {logoutError && <span className="header-auth-error" role="alert">{logoutError}</span>}
    </header>
  )
}
