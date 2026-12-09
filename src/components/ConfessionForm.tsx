import { FormEvent, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../services/supabase'
import { detectDevice } from '../utils/deviceDetection'
import { appConfig } from '../config/app'

export default function ConfessionForm() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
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
      setError('Please write a message before sending.')
      return
    }
    if (trimmed.length > appConfig.maxMessageLength) {
      setStatus('error')
      setError('Your message must be 1,000 characters or fewer.')
      return
    }
    if (!isSupabaseConfigured || !supabase) {
      setStatus('error')
      setError('Messaging is unavailable until Supabase is configured.')
      return
    }

    sendingRef.current = true
    setStatus('sending')
    setError('')
    try {
      const metadata = detectDevice()
      const honeypot = (document.querySelector('[name="website"]') as HTMLInputElement)?.value
      if (honeypot) throw new Error('Unable to send message.')
      const { error: insertError } = await supabase.from('messages').insert({
        message: trimmed,
        ...metadata,
      })
      if (insertError) throw insertError
      setMessage('')
      setStatus('success')
      cooldownRef.current = true
      window.localStorage.setItem('whisper-cooldown', String(Date.now()))
      window.setTimeout(() => { cooldownRef.current = false }, appConfig.submitCooldownMs)
    } catch {
      setStatus('error')
      setError('Your message could not be delivered. Please check your connection and try again.')
    } finally {
      sendingRef.current = false
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.12 }}
      className="glass-card w-full max-w-[680px]"
      aria-label="Anonymous message form"
      id="confession-form"
    >
      <form onSubmit={submit} noValidate>
        <div className="form-heading">
          <div>
            <p className="form-kicker">A LETTER TO NO ONE</p>
            <h2>Let it out.</h2>
          </div>
          <span className="form-seal"><LockKeyhole size={16} /></span>
        </div>
        <div className="relative">
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={appConfig.maxMessageLength}
            placeholder="Write something you've been keeping to yourself..."
            className="message-input"
            disabled={status === 'sending'}
            aria-label="Your anonymous message"
            aria-describedby="message-count"
          />
          <input name="website" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />
          <span id="message-count" className="character-count">{message.length} / {appConfig.maxMessageLength}</span>
        </div>

        {status === 'success' && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="success-message" role="status">
            <span className="success-icon"><Check size={15} /></span>
            Your message has been delivered. Thank you for sharing.
          </motion.div>
        )}
        {status === 'error' && (
          <p className="error-message" role="alert">{error}</p>
        )}

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={status === 'sending'}
          className="send-button"
        >
          {status === 'sending' ? (
            <><LoaderCircle className="animate-spin" size={18} /> Sending...</>
          ) : (
            <>Send Message <ArrowUpRight size={18} /></>
          )}
        </motion.button>
      </form>
      <div className="privacy-note">
        <ShieldCheck size={15} />
        <span>Your identity stays private. Basic device details help us protect and manage messages.</span>
      </div>
    </motion.section>
  )
}
