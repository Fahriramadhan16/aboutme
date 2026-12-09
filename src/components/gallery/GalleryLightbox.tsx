import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { GalleryPhoto } from '../../types/gallery'

type Props = {
  photos: GalleryPhoto[]
  index: number
  onSelect: (index: number) => void
  onClose: () => void
}

export default function GalleryLightbox({ photos, index, onSelect, onClose }: Props) {
  const photo = photos[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  const currentIndex = useRef(index)
  const touchStartX = useRef<number | null>(null)

  useEffect(() => {
    currentIndex.current = index
  }, [index])

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight' && photos.length > 1) {
        event.preventDefault()
        onSelect((currentIndex.current + 1) % photos.length)
      } else if (event.key === 'ArrowLeft' && photos.length > 1) {
        event.preventDefault()
        onSelect((currentIndex.current - 1 + photos.length) % photos.length)
      } else if (event.key === 'Tab') {
        const dialog = closeRef.current?.closest('[role="dialog"]')
        const focusable = dialog?.querySelectorAll<HTMLElement>('button:not(:disabled)')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [onClose, onSelect, photos.length])

  if (!photo) return null

  const goPrevious = () => onSelect((index - 1 + photos.length) % photos.length)
  const goNext = () => onSelect((index + 1) % photos.length)

  return (
    <AnimatePresence>
      <motion.div
        className="gallery-lightbox-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <motion.section
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${index + 1} of ${photos.length}`}
          initial={{ opacity: 0, scale: 0.985, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.22 }}
        >
          <header className="gallery-lightbox-header">
            <span>{String(index + 1).padStart(2, '0')} <i>/</i> {String(photos.length).padStart(2, '0')}</span>
            <button type="button" ref={closeRef} onClick={onClose} aria-label="Close photo"><X size={20} /></button>
          </header>
          <div
            className="gallery-lightbox-media"
            onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null }}
            onTouchEnd={(event) => {
              const start = touchStartX.current
              const end = event.changedTouches[0]?.clientX
              if (start !== null && end !== undefined && Math.abs(end - start) > 48 && photos.length > 1) {
                if (end < start) goNext()
                else goPrevious()
              }
              touchStartX.current = null
            }}
          >
            <img src={photo.publicUrl} alt={photo.alt_text || photo.caption || 'WHISPER gallery photograph'} draggable={false} />
            {photos.length > 1 && (
              <>
                <button type="button" className="gallery-lightbox-arrow previous" onClick={goPrevious} aria-label="Previous photo"><ArrowLeft size={20} /></button>
                <button type="button" className="gallery-lightbox-arrow next" onClick={goNext} aria-label="Next photo"><ArrowRight size={20} /></button>
              </>
            )}
          </div>
          <footer className="gallery-lightbox-caption">
            <div>
              <p>{photo.caption || 'A moment in the WHISPER collection'}</p>
              <time dateTime={photo.created_at}>{new Date(photo.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</time>
            </div>
            <span className="gallery-lightbox-watermark">WHISPER</span>
          </footer>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  )
}
