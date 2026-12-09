import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { GalleryPhoto } from '../../types/gallery'

type Props = {
  photo: GalleryPhoto
  index: number
  total: number
  isAdmin: boolean
  busy: boolean
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
  onMove: (photoId: string, targetId: string) => void
}

export default function GalleryImageCard({
  photo,
  index,
  total,
  isAdmin,
  busy,
  onOpen,
  onEdit,
  onDelete,
  onMove,
}: Props) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const aspectRatio = `${photo.width} / ${photo.height}`

  return (
    <article
      className={`gallery-card ${isAdmin ? 'is-admin' : ''}`}
      draggable={isAdmin && !busy}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', photo.id)
        event.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(event) => {
        if (isAdmin && !busy) event.preventDefault()
      }}
      onDrop={(event) => {
        event.preventDefault()
        if (isAdmin && !busy) {
          const draggedId = event.dataTransfer.getData('text/plain')
          if (draggedId && draggedId !== photo.id) onMove(draggedId, photo.id)
        }
      }}
    >
      <div className={`gallery-image-frame ${loaded ? 'is-loaded' : ''}`} style={{ aspectRatio }}>
        {!loaded && !failed && <span className="gallery-image-placeholder" aria-hidden="true" />}
        {failed ? (
          <div className="gallery-image-failed" role="img" aria-label={photo.alt_text || 'Image unavailable'}>
            <span>Image unavailable</span>
          </div>
        ) : (
          <button type="button" className={`gallery-image-open ${loaded ? 'is-loaded' : ''}`} onClick={onOpen} aria-label={`View photo ${photo.caption || index + 1}`}>
            <img
              src={photo.publicUrl}
              alt={photo.alt_text || photo.caption || 'WHISPER gallery photograph'}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              draggable={false}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
            />
          </button>
        )}
        {isAdmin && (
          <div className="gallery-image-actions" aria-label="Manage image">
            <button type="button" onClick={onEdit} disabled={busy} aria-label={`Edit ${photo.caption || 'image'}`} title="Edit caption and alt text"><Pencil size={15} /></button>
            <button type="button" onClick={onDelete} disabled={busy} aria-label={`Delete ${photo.caption || 'image'}`} title="Delete image"><Trash2 size={15} /></button>
            <button type="button" onClick={() => onMove(photo.id, 'up')} disabled={busy || index === 0} aria-label="Move image up" title="Move up"><ArrowUp size={15} /></button>
            <button type="button" onClick={() => onMove(photo.id, 'down')} disabled={busy || index === total - 1} aria-label="Move image down" title="Move down"><ArrowDown size={15} /></button>
          </div>
        )}
      </div>
      {(photo.caption || isAdmin) && (
        <div className="gallery-card-caption">
          <p>{photo.caption || (isAdmin ? 'Add a caption' : '')}</p>
          <time dateTime={photo.created_at}>{new Date(photo.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</time>
        </div>
      )}
      {isAdmin && <span className="gallery-card-order">DRAG TO REORDER</span>}
    </article>
  )
}
