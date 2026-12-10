import { useEffect, useRef, useState } from 'react'
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { appConfig } from '../config/app'
import { useExperience } from '../hooks/useExperience'
import { supabase } from '../services/supabase'
import MusicControl from './MusicControl'

type Props = { isAdmin: boolean }

const navItems = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Keahlian', href: '#keahlian' },
  { label: 'Proyek', href: '#proyek' },
  { label: 'Pengalaman', href: '#pengalaman' },
  { label: 'Kontak', href: '#kontak' },
]

export default function SiteHeader({ isAdmin }: Props) {
  const location = useLocation()
  const isPortfolioRoute = location.pathname === '/'
  const { theme, toggleTheme } = useExperience()
  const [menuOpen, setMenuOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [activeSection, setActiveSection] = useState('beranda')
  const [signingOut, setSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const lastScroll = useRef(0)
  const menuRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY
      setCompact(next > 24)
      setHidden(next > 160 && next > lastScroll.current + 6)
      if (next < lastScroll.current - 6) setHidden(false)
      lastScroll.current = next

      let current = 'beranda'
      navItems.forEach((item) => {
        const section = document.querySelector(item.href)
        if (section && section.getBoundingClientRect().top <= 180) current = item.href.slice(1)
      })
      setActiveSection(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
      if (event.key === 'Tab' && menuRef.current) {
        const controls = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),summary,input'))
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
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const signOut = async () => {
    if (!supabase) {
      setLogoutError('Supabase is not configured.')
      return
    }
    setSigningOut(true)
    setLogoutError('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'You could not be signed out.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className={`site-header ${compact ? 'is-compact' : ''} ${hidden ? 'is-hidden' : ''}`}>
      <span className="scroll-progress" data-scroll-progress aria-hidden="true" />
      <Link to="/" className="brand-mark" aria-label="Fahri Ramadhan, beranda">
        <span className="brand-monogram" aria-hidden="true">FR</span>
        <span className="brand-name">Fahri Ramadhan</span>
      </Link>
      <button
        type="button"
        className="menu-toggle"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={18} /> : <Menu size={18} />}
      </button>
      <nav ref={menuRef} className={`header-actions ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        {isPortfolioRoute ? <div className="header-nav-links">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={activeSection === item.href.slice(1) ? 'active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </div> : (
          <div className="header-nav-links">
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>Beranda</NavLink>
            <NavLink to="/gallery" className={({ isActive }) => isActive ? 'active' : ''}>Gallery</NavLink>
          </div>
        )}
        <div className="header-tools">
          <MusicControl />
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
        {isAdmin && (
          <button type="button" className="header-logout" onClick={() => void signOut()} disabled={signingOut}>
            <LogOut size={15} /> {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        )}
        <NavLink to={isAdmin ? appConfig.dashboardRoute : appConfig.adminRoute} className="mobile-admin-link">
          {isAdmin ? 'Dashboard' : 'Admin'}
        </NavLink>
      </nav>
      {logoutError && <span className="header-auth-error" role="alert">{logoutError}</span>}
    </header>
  )
}
