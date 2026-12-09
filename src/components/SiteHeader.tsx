import { useState } from 'react'
import { ArrowUpRight, LogOut } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { appConfig } from '../config/app'
import { supabase } from '../services/supabase'
import MusicControl from './MusicControl'
import ThemeToggle from './ThemeToggle'

type Props = {
  isAdmin: boolean
}

export default function SiteHeader({ isAdmin }: Props) {
  const [signingOut, setSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const signOut = async () => {
    if (!supabase) {
      setLogoutError('Supabase is not configured. You could not be signed out.')
      return
    }

    setSigningOut(true)
    setLogoutError('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'You could not be signed out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className={`site-header ${isAdmin ? 'has-admin-session' : ''}`}>
      <Link to="/" className="brand-mark" aria-label="WHISPER home">
        <span className="brand-symbol" />
        WHISPER
      </Link>
      <nav className="header-actions" aria-label="Main navigation">
        <NavLink
          to="/gallery"
          className={({ isActive }) => `gallery-nav-link ${isActive ? 'active' : ''}`}
          aria-label="Gallery"
        >
          GALLERY
        </NavLink>
        <NavLink
          to={isAdmin ? appConfig.dashboardRoute : appConfig.adminRoute}
          className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`}
        >
          {isAdmin ? 'Dashboard' : 'Admin'} <ArrowUpRight size={14} />
        </NavLink>
        {isAdmin && (
          <button type="button" className="header-logout" onClick={() => void signOut()} disabled={signingOut}>
            <LogOut size={14} />
            <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        )}
        <MusicControl />
        <ThemeToggle />
      </nav>
      {logoutError && <span className="header-auth-error" role="alert">{logoutError}</span>}
    </header>
  )
}
