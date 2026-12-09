import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import type { GalleryPhoto } from '../../types/gallery'

type Props = {
  photo: GalleryPhoto
  busy: boolean
  onClose: () => void
  onSave: (caption: string, altText: string) => void
}

export default function GalleryEditModal({ photo, busy, onClose, onSave }: Props) {
  const [caption, setCaption] = useState(photo.caption ?? '')
  const [altText, setAltText] = useState(photo.alt_text)
  const captionRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    captionRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [busy, onClose])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave(caption.trim(), altText.trim())
  }

  return (
    <div className="gallery-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onClose()
    }}>
      <section className="gallery-form-modal" role="dialog" aria-modal="true" aria-labelledby="gallery-edit-title">
        <header className="gallery-modal-heading">
          <div><p className="eyebrow"><span /> IMAGE DETAILS</p><h2 id="gallery-edit-title">Edit photo details</h2></div>
          <button type="button" className="icon-action" onClick={onClose} disabled={busy} aria-label="Close edit dialog"><X size={18} /></button>
        </header>
        <form onSubmit={submit}>
          <label htmlFor="gallery-caption">Caption</label>
          <input ref={captionRef} id="gallery-caption" maxLength={160} value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="A short title for this moment" />
          <label htmlFor="gallery-alt-text">Alt text</label>
          <textarea id="gallery-alt-text" required maxLength={300} value={altText} onChange={(event) => setAltText(event.target.value)} placeholder="Describe the important visual details" />
          <div className="gallery-modal-actions">
            <button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="gallery-primary-button" disabled={busy || !altText.trim()}>{busy ? 'Saving…' : 'Save details'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
