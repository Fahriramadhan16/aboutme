import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  Clock3,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  MailCheck,
  MailOpen,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../services/supabase'
import type { MessageStatus, WhisperMessage } from '../types/message'
import { useAdminSession } from '../hooks/useAdminSession'
import { appConfig } from '../config/app'
import ThemeToggle from '../components/ThemeToggle'

type FeedbackCategory = 'Saran' | 'Kritik' | 'Cerita'

function getMessageCategory(message: string): FeedbackCategory | 'Umum' {
  const match = /^\[(Saran|Kritik|Cerita)\]\s*/.exec(message)
  return match?.[1] as FeedbackCategory | undefined ?? 'Umum'
}

function getMessageText(message: string) {
  return message.replace(/^\[(Saran|Kritik|Cerita)\]\s*/, '')
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState<WhisperMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<MessageStatus>('all')
  const [sortNewest, setSortNewest] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'Saran' | 'Kritik' | 'Cerita'>('all')
  const [deleteTarget, setDeleteTarget] = useState<WhisperMessage | null>(null)
  const [selectedMessage, setSelectedMessage] = useState<WhisperMessage | null>(null)
  const sessionState = useAdminSession()

  const authorizeAndLoad = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data, error: messageError } = await supabase
        .from('messages')
        .select('id,message,created_at,is_read,device_type,browser,operating_system,user_agent')
        .order('created_at', { ascending: false })
      if (messageError) throw messageError
      setMessages(data ?? [])
    } catch {
      setError('Messages could not be loaded. Check your connection and access permissions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (sessionState.status === 'unauthorized') {
      navigate(appConfig.adminRoute, { replace: true })
      return
    }
    if (sessionState.status === 'forbidden') {
      setError('You do not have dashboard access.')
      setLoading(false)
      return
    }
    if (sessionState.status === 'unconfigured') {
      setError('Supabase is not configured.')
      setLoading(false)
      return
    }
    if (sessionState.status === 'error') {
      setError('Your admin access could not be verified. Please refresh and try again.')
      setLoading(false)
      return
    }
    if (sessionState.status === 'authorized') void authorizeAndLoad()
  }, [authorizeAndLoad, navigate, sessionState])

  useEffect(() => {
    if (!selectedMessage) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedMessage(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedMessage])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return messages
      .filter((item) => status === 'all' || (status === 'read' ? item.is_read : !item.is_read))
      .filter((item) => categoryFilter === 'all' || getMessageCategory(item.message) === categoryFilter)
      .filter((item) => !needle || item.message.toLowerCase().includes(needle))
      .sort((a, b) => sortNewest
        ? b.created_at.localeCompare(a.created_at)
        : a.created_at.localeCompare(b.created_at))
  }, [messages, search, status, sortNewest, categoryFilter])

  const markRead = async (item: WhisperMessage) => {
    if (!supabase) return
    setActionError('')
    try {
      const { data, error: updateError } = await supabase
        .from('messages')
        .update({ is_read: !item.is_read })
        .eq('id', item.id)
        .select('id')
        .maybeSingle()
      if (updateError) throw updateError
      if (!data) throw new Error('Message was not updated.')
      const updatedMessage = { ...item, is_read: !item.is_read }
      setMessages((current) => current.map((message) => message.id === item.id ? updatedMessage : message))
      setSelectedMessage((current) => current?.id === item.id ? updatedMessage : current)
    } catch {
      setActionError('The message status could not be updated. Please try again.')
    }
  }

  const removeMessage = async () => {
    if (!deleteTarget || !supabase) return
    setActionError('')
    try {
      const { data, error: deleteError } = await supabase
        .from('messages')
        .delete()
        .eq('id', deleteTarget.id)
        .select('id')
        .maybeSingle()
      if (deleteError) throw deleteError
      if (!data) throw new Error('Message was not deleted.')
      setMessages((current) => current.filter((message) => message.id !== deleteTarget.id))
      setSelectedMessage((current) => current?.id === deleteTarget.id ? null : current)
      setDeleteTarget(null)
    } catch {
      setActionError('The message could not be deleted. Please try again.')
    }
  }

  const logout = async () => {
    try {
      const { error: signOutError } = await supabase?.auth.signOut() ?? {}
      if (signOutError) throw signOutError
      navigate(appConfig.adminRoute, { replace: true })
    } catch {
      setActionError('You could not be signed out. Please try again.')
    }
  }

  const readCount = messages.filter((item) => item.is_read).length
  const unreadCount = messages.length - readCount
  const latestMessage = messages[0]
  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <main className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="brand-mark dashboard-logo">
          <span className="brand-symbol" /> WHISPER
        </Link>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          <button type="button" className="sidebar-link active" onClick={() => scrollToSection('overview')}><LayoutDashboard size={17} /> Overview</button>
          <button type="button" className="sidebar-link" onClick={() => scrollToSection('messages')}><Inbox size={17} /> Messages <span>{messages.length}</span></button>
          <Link to="/gallery" className="sidebar-link"><Images size={17} /> GALLERY <span>Manage</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-session"><ShieldCheck size={16} /><span>Secure admin session</span></div>
          <button type="button" className="sidebar-logout" onClick={logout}><LogOut size={16} /> Sign out</button>
          <Link className="sidebar-home" to="/">Return to public page <ArrowUpRight size={14} /></Link>
        </div>
      </aside>

      <section className="dashboard-content">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-label"><span className="brand-symbol" /> WHISPER <span>/</span> CONTROL CENTER</div>
          <nav className="mobile-nav" aria-label="Dashboard navigation">
            <button type="button" onClick={() => scrollToSection('overview')} aria-label="Go to overview"><LayoutDashboard size={16} /></button>
            <button type="button" onClick={() => scrollToSection('messages')} aria-label="Go to messages"><Inbox size={16} /></button>
            <Link to="/gallery" aria-label="Open Gallery management"><Images size={16} /></Link>
          </nav>
          <div className="dashboard-topbar-actions">
            <ThemeToggle />
            <button type="button" onClick={logout} className="icon-action topbar-logout" aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
          </div>
        </header>

        <div className="dashboard-main">
          <section id="overview" className="dashboard-welcome">
            <div>
              <p className="eyebrow"><span /> YOUR PRIVATE SPACE</p>
              <h1>Message overview<span>.</span></h1>
              <p>A considered view of everything shared with WHISPER.</p>
            </div>
            <div className="welcome-date"><Clock3 size={15} /> {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
          </section>

          {error && <p className="dashboard-alert" role="alert">{error}</p>}

          <section className="stats-grid" aria-label="Message statistics">
            <StatCard icon={<Inbox />} label="Total messages" value={messages.length.toLocaleString()} />
            <StatCard icon={<MailCheck />} label="Unread" value={unreadCount.toLocaleString()} accent />
            <StatCard icon={<MailOpen />} label="Read" value={readCount.toLocaleString()} />
            <StatCard
              icon={<Clock3 />}
              label="Latest message"
              value={latestMessage ? new Date(latestMessage.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}
              detail={latestMessage ? new Date(latestMessage.created_at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : 'No messages yet'}
            />
          </section>

          <section id="messages" className="message-management">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><span /> INBOX</p>
                <h2>Messages <span>{messages.length}</span></h2>
              </div>
              <button type="button" onClick={() => void authorizeAndLoad()} className="refresh-button" disabled={loading}>
                <RefreshCw size={15} className={loading ? 'is-spinning' : ''} /> Refresh
              </button>
            </div>

            <div className="message-toolbar">
              <label className="search-wrap">
                <Search size={16} />
                <span className="sr-only">Search messages</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your messages" />
              </label>
              <label className="select-wrap">
                <span className="sr-only">Filter messages</span>
                <select value={status} onChange={(event) => setStatus(event.target.value as MessageStatus)}>
                  <option value="all">All messages</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                </select>
              </label>
              <label className="select-wrap">
                <span className="sr-only">Filter category</span>
                <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as typeof categoryFilter)}>
                  <option value="all">Semua kategori</option>
                  <option value="Saran">Saran</option>
                  <option value="Kritik">Kritik</option>
                  <option value="Cerita">Cerita</option>
                </select>
              </label>
              <label className="select-wrap">
                <span className="sr-only">Sort messages</span>
                <select value={sortNewest ? 'newest' : 'oldest'} onChange={(event) => setSortNewest(event.target.value === 'newest')}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </label>
            </div>

            {actionError && <p className="dashboard-alert" role="alert">{actionError}</p>}

            {loading ? (
              <div className="message-list" aria-label="Loading messages">
                {[0, 1, 2].map((item) => <div className="message-skeleton" key={item}><span /><span /><span /></div>)}
              </div>
            ) : error ? (
              <div className="dashboard-empty"><Inbox size={24} /><p>Messages are unavailable right now.</p></div>
            ) : filtered.length === 0 ? (
              <div className="dashboard-empty">
                <div className="empty-icon"><Inbox size={22} /></div>
                <h3>{messages.length ? 'No matching messages' : 'Your inbox is quiet'}</h3>
                <p>{messages.length ? 'Try another search or filter.' : 'New messages will find their way here.'}</p>
              </div>
            ) : (
              <div className="message-list">
                {filtered.map((item, index) => (
                  <motion.article
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: Math.min(index * 0.035, 0.2) }}
                    key={item.id}
                    className={`message-card ${item.is_read ? '' : 'unread'}`}
                  >
                    <div className="message-card-heading">
                      <span className={`message-status ${item.is_read ? 'read' : ''}`}>
                        <span /> {item.is_read ? 'Read' : 'New message'}
                      </span>
                      <span className={`category-badge category-${getMessageCategory(item.message).toLowerCase()}`}>
                        {getMessageCategory(item.message)}
                      </span>
                      <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time>
                    </div>
                    <button type="button" className="message-content-button" onClick={() => setSelectedMessage(item)} aria-label="Open message details">
                      <p>{getMessageText(item.message)}</p>
                      <span className="message-detail-link">Read message <ArrowUpRight size={14} /></span>
                    </button>
                    <div className="message-card-footer">
                      <div className="device-meta">
                        <span>{item.device_type || 'Unknown device'}</span>
                        <span>{item.browser || 'Unknown browser'}</span>
                        <span>{item.operating_system || 'Unknown OS'}</span>
                      </div>
                      <div className="message-actions">
                        <button type="button" className="message-action" onClick={() => void markRead(item)} aria-label={item.is_read ? 'Mark as unread' : 'Mark as read'}>
                          <Check size={14} /> <span>{item.is_read ? 'Mark unread' : 'Mark read'}</span>
                        </button>
                        <button type="button" className="message-delete" onClick={() => setDeleteTarget(item)} aria-label="Delete message">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </section>
          <footer className="dashboard-footer">WHISPER <span>·</span> A quieter kind of inbox</footer>
        </div>
      </section>

      {selectedMessage && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedMessage(null)
        }}>
          <motion.section
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="message-detail-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-detail-title"
          >
            <div className="dialog-heading">
              <div><p className="eyebrow"><span /> PRIVATE MESSAGE</p><h2 id="message-detail-title">A note for you</h2></div>
              <button type="button" className="icon-action" onClick={() => setSelectedMessage(null)} aria-label="Close message details"><X size={17} /></button>
            </div>
            <span className={`category-badge category-${getMessageCategory(selectedMessage.message).toLowerCase()}`}>
              {getMessageCategory(selectedMessage.message)}
            </span>
            <p className="detail-message">{getMessageText(selectedMessage.message)}</p>
            <time className="detail-time" dateTime={selectedMessage.created_at}>{new Date(selectedMessage.created_at).toLocaleString()}</time>
            <div className="detail-metadata">
              <span>{selectedMessage.device_type || 'Unknown device'}</span>
              <span>{selectedMessage.browser || 'Unknown browser'}</span>
              <span>{selectedMessage.operating_system || 'Unknown OS'}</span>
            </div>
            <p className="detail-user-agent">{selectedMessage.user_agent || 'Device user agent unavailable'}</p>
            <div className="dialog-actions">
              <button type="button" className="secondary-button" onClick={() => void markRead(selectedMessage)}>
                <Check size={15} /> Mark {selectedMessage.is_read ? 'unread' : 'read'}
              </button>
              <button type="button" className="danger-button" onClick={() => setDeleteTarget(selectedMessage)}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </motion.section>
        </div>
      )}

      {deleteTarget && (
        <div className="dialog-backdrop" role="presentation">
          <motion.section
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <div className="confirm-icon"><Trash2 size={18} /></div>
            <h2 id="delete-title">Delete this message?</h2>
            <p>This action can’t be undone.</p>
            <div className="dialog-actions">
              <button type="button" onClick={() => setDeleteTarget(null)} className="secondary-button">Keep message</button>
              <button type="button" onClick={() => void removeMessage()} className="danger-button">Delete message</button>
            </div>
          </motion.section>
        </div>
      )}
    </main>
  )
}

function StatCard({
  icon,
  label,
  value,
  detail,
  accent = false,
}: {
  icon: ReactNode
  label: string
  value: string
  detail?: string
  accent?: boolean
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 9 }}
      animate={{ opacity: 1, y: 0 }}
      className={`stat-card ${accent ? 'accent' : ''}`}
    >
      <div className="stat-icon">{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      {detail && <span className="stat-detail">{detail}</span>}
    </motion.article>
  )
}
