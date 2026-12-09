import { Trash2 } from 'lucide-react'
import type { GalleryPhoto } from '../../types/gallery'

type Props = {
  photo: GalleryPhoto
  busy: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function GalleryDeleteModal({ photo, busy, onClose, onConfirm }: Props) {
  return (
    <div className="gallery-modal-backdrop" role="presentation">
      <section className="gallery-delete-modal" role="dialog" aria-modal="true" aria-labelledby="gallery-delete-title">
        <div className="gallery-delete-icon"><Trash2 size={18} /></div>
        <h2 id="gallery-delete-title">Remove this photo?</h2>
        <p>{photo.caption || 'This photo'} will be removed from the collection.</p>
        <div className="gallery-modal-actions">
          <button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Keep photo</button>
          <button type="button" className="danger-button" onClick={onConfirm} disabled={busy}>{busy ? 'Removing…' : 'Remove photo'}</button>
        </div>
      </section>
    </div>
  )
}
