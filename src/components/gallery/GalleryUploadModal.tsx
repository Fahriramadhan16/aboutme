import { useEffect, useRef, useState, type DragEvent, type ChangeEvent } from 'react'
import { ArrowDown, ArrowUp, ImagePlus, Trash2, Upload, X } from 'lucide-react'
import type { GalleryDraft } from '../../types/gallery'
import { validateGalleryImage } from '../../utils/galleryImages'

type Props = {
  busy: boolean
  progress: { completed: number; total: number; fileName: string }
  error: string
  onClose: () => void
  onUpload: (drafts: GalleryDraft[]) => void
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function GalleryUploadModal({ busy, progress, error, onClose, onUpload }: Props) {
  const [drafts, setDrafts] = useState<GalleryDraft[]>([])
  const [validationError, setValidationError] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const previewUrls = useRef(new Set<string>())
  const closeRef = useRef<HTMLButtonElement>(null)
  const busyRef = useRef(busy)
  const onCloseRef = useRef(onClose)
  busyRef.current = busy
  onCloseRef.current = onClose

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busyRef.current) onCloseRef.current()
    }
    window.addEventListener('keydown', handleKeyDown)
    const urls = previewUrls.current
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      urls.forEach((url) => URL.revokeObjectURL(url))
      previousFocus?.focus()
    }
  }, [])

  const addFiles = async (files: FileList | File[]) => {
    setValidationError('')
    const accepted: GalleryDraft[] = []
    const rejected: string[] = []
    for (const file of Array.from(files)) {
      const error = await validateGalleryImage(file)
      if (error) {
        rejected.push(`${file.name}: ${error}`)
        continue
      }
      const previewUrl = URL.createObjectURL(file)
      previewUrls.current.add(previewUrl)
      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl,
        caption: '',
        altText: '',
      })
    }
    if (accepted.length) setDrafts((current) => [...current, ...accepted])
    if (rejected.length) setValidationError(rejected.join(' '))
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) void addFiles(event.target.files)
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files.length) void addFiles(event.dataTransfer.files)
  }

  const removeDraft = (id: string) => {
    setDrafts((current) => {
      const draft = current.find((item) => item.id === id)
      if (draft) {
        URL.revokeObjectURL(draft.previewUrl)
        previewUrls.current.delete(draft.previewUrl)
      }
      return current.filter((item) => item.id !== id)
    })
  }

  const updateDraft = (id: string, values: Partial<Pick<GalleryDraft, 'caption' | 'altText'>>) => {
    setDrafts((current) => current.map((item) => item.id === id ? { ...item, ...values } : item))
  }

  const moveDraft = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= drafts.length) return
    setDrafts((current) => {
      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    })
  }

  const progressPercent = progress.total ? Math.round((progress.completed / progress.total) * 100) : 0

  return (
    <div className="gallery-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onClose()
    }}>
      <section className="gallery-upload-modal" role="dialog" aria-modal="true" aria-labelledby="gallery-upload-title">
        <header className="gallery-modal-heading">
          <div>
            <p className="eyebrow"><span /> COLLECTION MANAGEMENT</p>
            <h2 id="gallery-upload-title">Add photos</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-action" onClick={onClose} disabled={busy} aria-label="Close upload dialog"><X size={18} /></button>
        </header>

        <div
          className={`gallery-dropzone ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
          }}
          onDrop={handleDrop}
        >
          <div className="gallery-drop-icon"><ImagePlus size={20} /></div>
          <p>Drop photos here, or <button type="button" onClick={() => inputRef.current?.click()} disabled={busy}>browse files</button></p>
          <span>JPG, PNG or WebP · up to 10 MB per image</span>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={handleFileChange} disabled={busy} />
        </div>

        {(validationError || error) && <p className="gallery-inline-error" role="alert">{validationError || error}</p>}

        {drafts.length > 0 && (
          <div className="gallery-upload-queue">
            <div className="gallery-queue-heading">
              <span>{drafts.length} {drafts.length === 1 ? 'photo' : 'photos'} ready</span>
              <button type="button" onClick={() => inputRef.current?.click()} disabled={busy}>Add more</button>
            </div>
            {drafts.map((draft, index) => (
              <article className="gallery-draft" key={draft.id} draggable={!busy} onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', String(index))
                event.dataTransfer.effectAllowed = 'move'
              }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
                event.preventDefault()
                const from = Number(event.dataTransfer.getData('text/plain'))
                if (Number.isInteger(from) && from !== index) moveDraft(from, index)
              }}>
                <img src={draft.previewUrl} alt={draft.altText || draft.file.name} draggable={false} />
                <div className="gallery-draft-details">
                  <div className="gallery-draft-file">
                    <span title={draft.file.name}>{draft.file.name}</span>
                    <small>{draft.file.type.split('/')[1]?.toUpperCase() || 'IMAGE'} · {formatBytes(draft.file.size)}</small>
                  </div>
                  <label>
                    <span>Caption</span>
                    <input maxLength={160} value={draft.caption} onChange={(event) => updateDraft(draft.id, { caption: event.target.value })} placeholder="Optional caption" disabled={busy} />
                  </label>
                  <label>
                    <span>Alt text <b>Required</b></span>
                    <input maxLength={300} value={draft.altText} onChange={(event) => updateDraft(draft.id, { altText: event.target.value })} placeholder="Describe this photo" disabled={busy} />
                  </label>
                </div>
                <div className="gallery-draft-actions" aria-label="Photo queue actions">
                  <button type="button" onClick={() => moveDraft(index, index - 1)} disabled={busy || index === 0} aria-label="Move photo earlier"><ArrowUp size={15} /></button>
                  <button type="button" onClick={() => moveDraft(index, index + 1)} disabled={busy || index === drafts.length - 1} aria-label="Move photo later"><ArrowDown size={15} /></button>
                  <button type="button" onClick={() => removeDraft(draft.id)} disabled={busy} aria-label={`Remove ${draft.file.name} from queue`}><Trash2 size={15} /></button>
                </div>
              </article>
            ))}
          </div>
        )}

        {busy && (
          <div className="gallery-upload-progress" role="status" aria-live="polite">
            <div><span>{progress.fileName ? `Preparing ${progress.fileName}` : 'Preparing photos'}</span><span>{progress.completed} / {progress.total} · {progressPercent}%</span></div>
            <progress max={progress.total || 1} value={progress.completed} />
          </div>
        )}

        <footer className="gallery-modal-actions">
          <button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button>
          <button
            type="button"
            className="gallery-primary-button"
            onClick={() => onUpload(drafts)}
            disabled={busy || drafts.length === 0 || drafts.some((draft) => !draft.altText.trim())}
          >
            {busy ? <><Upload size={15} /> Uploading…</> : <><Upload size={15} /> Confirm upload</>}
          </button>
        </footer>
        <p className="gallery-upload-footnote">Images are optimized, stripped of location metadata, and watermarked before upload.</p>
      </section>
    </div>
  )
}
