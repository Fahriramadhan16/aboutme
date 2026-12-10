import { FormEvent, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Fingerprint, LoaderCircle, LockKeyhole } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader'
import { isSupabaseConfigured, supabase } from '../services/supabase'
import { appConfig } from '../config/app'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured.')
      return
    }
    setLoading(true)
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) {
        setError(signInError.message === 'Invalid login credentials'
          ? 'Email or password is incorrect.'
          : 'Sign-in failed. Please try again.')
        return
      }

      const userId = data.user?.id
      if (!userId) {
        await supabase.auth.signOut()
        setError('Sign-in succeeded, but the user could not be verified.')
        return
      }

      const { data: admin, error: adminError } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle()

      if (adminError || !admin) {
        await supabase.auth.signOut()
        setError(adminError
          ? 'Admin access could not be verified. Please try again.'
          : 'This account does not have admin access.')
        return
      }

      navigate(appConfig.dashboardRoute, { replace: true })
    } catch {
      setError('Sign-in could not be completed. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page-wrap">
      <div className="auth-header-shell">
        <SiteHeader isAdmin={false} />
      </div>
      <main className="auth-shell">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="auth-card"
        >
          <div className="auth-icon"><Fingerprint size={21} /></div>
          <p className="eyebrow"><span /> PRIVATE ACCESS</p>
          <h1>Welcome back.</h1>
          <p className="auth-subtitle">Sign in to your private message space.</p>
          <form onSubmit={submit} noValidate>
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
            <label htmlFor="password">Password</label>
            <div className="password-wrap">
              <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && <p className="error-message" role="alert">{error}</p>}
            <motion.button whileTap={{ scale: 0.98 }} type="submit" className="send-button" disabled={loading}>
              {loading ? <><LoaderCircle className="animate-spin" size={18} /> Verifying access...</> : <>Sign in securely <ArrowUpRight size={17} /></>}
            </motion.button>
          </form>
          <div className="auth-foot">
            <LockKeyhole size={13} />
            <span>Only approved administrators can view messages.</span>
          </div>
          <Link to="/" className="back-link"><ArrowLeft size={14} /> Kembali ke Beranda</Link>
        </motion.section>
        <p className="auth-copyright">© {new Date().getFullYear()} WHISPER · PRIVATE MESSAGE CONTROL</p>
      </main>
    </div>
  )
}
