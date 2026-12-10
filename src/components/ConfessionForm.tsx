import { FormEvent, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../services/supabase'
import { detectDevice } from '../utils/deviceDetection'
import { appConfig } from '../config/app'

export type FeedbackCategory = 'Saran' | 'Kritik' | 'Cerita'
const categories: FeedbackCategory[] = ['Saran', 'Kritik', 'Cerita']
const placeholders: Record<FeedbackCategory, string> = {
  Saran: 'Tulis saran yang ingin disampaikan...',
  Kritik: 'Sampaikan kritik secara terbuka dan tertata...',
  Cerita: 'Bagikan cerita atau pengalaman singkat...',
}

export default function ConfessionForm() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const [category, setCategory] = useState<FeedbackCategory>('Saran')
  const sendingRef = useRef(false)
  const cooldownRef = useRef(false)

  useEffect(() => {
    const cooldown = window.localStorage.getItem('whisper-cooldown')
    if (cooldown && Date.now() - Number(cooldown) < appConfig.submitCooldownMs) cooldownRef.current = true
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sendingRef.current || cooldownRef.current) return
    const trimmed = message.trim()
    if (!trimmed) {
      setStatus('error')
      setError('Tuliskan pesan terlebih dahulu sebelum mengirim.')
      return
    }
    if (trimmed.length > appConfig.maxMessageLength) {
      setStatus('error')
      setError('Pesan maksimal 1.000 karakter.')
      return
    }
    if (!isSupabaseConfigured || !supabase) {
      setStatus('error')
      setError('Layanan pesan belum tersedia karena konfigurasi Supabase belum aktif.')
      return
    }

    sendingRef.current = true
    setStatus('sending')
    setError('')
    try {
      const metadata = detectDevice()
      const honeypot = (document.querySelector('[name="website"]') as HTMLInputElement)?.value
      if (honeypot) throw new Error('Pesan tidak dapat dikirim.')
      const { error: insertError } = await supabase.from('messages').insert({
        message: `[${category}] ${trimmed}`,
        ...metadata,
      })
      if (insertError) throw insertError
      setMessage('')
      setCategory('Saran')
      setStatus('success')
      cooldownRef.current = true
      window.localStorage.setItem('whisper-cooldown', String(Date.now()))
      window.setTimeout(() => { cooldownRef.current = false }, appConfig.submitCooldownMs)
    } catch {
      setStatus('error')
      setError('Pesan gagal terkirim. Periksa koneksi Anda lalu coba lagi.')
    } finally {
      sendingRef.current = false
    }
  }

  const activeIndex = categories.indexOf(category)

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card w-full"
      aria-label="Formulir pesan anonim"
      id="confession-form"
    >
      <form onSubmit={submit} noValidate>
        <div className="form-heading">
          <div>
            <p className="form-kicker">SARAN • KRITIK • CERITA</p>
            <h3>Tulis pesanmu.</h3>
          </div>
          <span className="form-seal" aria-hidden="true"><LockKeyhole size={16} /></span>
        </div>

        <div
          className="feedback-category segmented-control"
          role="radiogroup"
          aria-label="Kategori pesan"
          style={{ '--seg-index': activeIndex, '--seg-count': categories.length } as React.CSSProperties}
        >
          <span className="segmented-thumb" aria-hidden="true" />
          {categories.map((option) => (
            <button
              type="button"
              role="radio"
              aria-checked={category === option}
              className={category === option ? 'active' : ''}
              key={option}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
                event.preventDefault()
                const index = categories.indexOf(option)
                const nextIndex = event.key === 'ArrowRight'
                  ? (index + 1) % categories.length
                  : (index - 1 + categories.length) % categories.length
                setCategory(categories[nextIndex])
                const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button')
                buttons?.[nextIndex]?.focus()
              }}
              onClick={() => setCategory(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="relative">
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={appConfig.maxMessageLength}
            placeholder={placeholders[category]}
            className="message-input"
            disabled={status === 'sending'}
            aria-label="Pesan anonim"
            aria-describedby="message-count"
          />
          <input name="website" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />
          <span
            id="message-count"
            className={`character-count ${message.length > 900 ? 'is-near-limit' : ''}`}
          >
            {message.length} / {appConfig.maxMessageLength}
          </span>
        </div>

        {status === 'success' && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="success-message" role="status">
            <span className="success-icon"><Check size={15} /></span>
            Pesan berhasil terkirim. Terima kasih sudah berbagi.
          </motion.div>
        )}
        {status === 'error' && (
          <p className="error-message" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={status === 'sending' || !message.trim()}
          className="send-button"
        >
          {status === 'sending' ? (
            <><LoaderCircle className="animate-spin" size={18} /> Mengirim...</>
          ) : (
            <>Kirim pesan <ArrowUpRight size={18} /></>
          )}
        </button>
      </form>
      <div className="privacy-note">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>Identitas Anda tetap rahasia. Informasi perangkat dasar hanya dipakai untuk menjaga keamanan layanan.</span>
      </div>
    </motion.section>
  )
}
