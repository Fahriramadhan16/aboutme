import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Images, Plus, RefreshCw, ShieldCheck } from 'lucide-react'
import GalleryDeleteModal from '../components/gallery/GalleryDeleteModal'
import GalleryEditModal from '../components/gallery/GalleryEditModal'
import GalleryImageCard from '../components/gallery/GalleryImageCard'
import GalleryLightbox from '../components/gallery/GalleryLightbox'
import GalleryUploadModal from '../components/gallery/GalleryUploadModal'
import SiteHeader from '../components/SiteHeader'
import { useAdminSession } from '../hooks/useAdminSession'
import { isSupabaseConfigured, supabase } from '../services/supabase'
import type { GalleryDraft, GalleryImageRecord, GalleryPhoto } from '../types/gallery'
import { processGalleryImage } from '../utils/galleryImages'

const GALLERY_BUCKET = 'gallery'
const galleryColumns = 'id,storage_path,caption,alt_text,width,height,sort_order,created_at'

function toGalleryPhoto(image: GalleryImageRecord): GalleryPhoto {
  if (!supabase) throw new Error('Supabase is not configured.')
  return {
    ...image,
    publicUrl: supabase.storage.from(GALLERY_BUCKET).getPublicUrl(image.storage_path).data.publicUrl,
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  if (typeof error === 'string') return error
  return fallback
}

function getGalleryLoadError(error: unknown) {
  if (
    typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === 'PGRST205'
  ) {
    return 'Database galeri belum disiapkan. Terapkan migrasi 202612100003_create_gallery.sql di Supabase SQL Editor, lalu coba lagi.'
  }
  return getErrorMessage(error, 'Gallery photos could not be loaded.')
}

export default function GalleryPage() {
  const adminSession = useAdminSession()
  const [photos, setPhotos] = useState<GalleryPhoto[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadProgress, setUploadProgress] = useState({ completed: 0, total: 0, fileName: '' })
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [deletingPhoto, setDeletingPhoto] = useState<GalleryPhoto | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const uploadLock = useRef(false)

  const isAdmin = adminSession.status === 'authorized'

  useEffect(() => {
    if (isAdmin) return
    setUploadOpen(false)
    setEditingPhoto(null)
    setDeletingPhoto(null)
  }, [isAdmin])

  const loadPhotos = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoadError('Gallery is unavailable until Supabase is configured.')
      setLoading(false)
      return
    }

    setLoading(true)
    setLoadError('')
    try {
      const { data, error } = await supabase
        .from('gallery_images')
        .select(galleryColumns)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
      if (error) throw error
      setPhotos((data ?? []).map((image) => toGalleryPhoto(image as GalleryImageRecord)))
    } catch (error) {
      setLoadError(getGalleryLoadError(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPhotos()
  }, [loadPhotos])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const handleUpload = useCallback(async (drafts: GalleryDraft[]) => {
    if (!supabase || adminSession.status !== 'authorized') {
      setUploadError('Admin access is required to upload photos.')
      return
    }
    if (uploadLock.current || drafts.length === 0) return

    uploadLock.current = true
    setUploading(true)
    setUploadError('')
    setActionError('')
    setUploadProgress({ completed: 0, total: drafts.length, fileName: '' })
    const storage = supabase.storage.from(GALLERY_BUCKET)
    const uploadedPaths: string[] = []

    try {
      const nextOrder = photos.reduce((max, photo) => Math.max(max, photo.sort_order), -1) + 1
      const rows: Array<Omit<GalleryImageRecord, 'id' | 'created_at'>> = []

      for (let index = 0; index < drafts.length; index += 1) {
        const draft = drafts[index]
        setUploadProgress({ completed: index, total: drafts.length, fileName: draft.file.name })
        const processed = await processGalleryImage(draft.file)
        const extension = processed.blob.type === 'image/webp'
          ? 'webp'
          : processed.blob.type === 'image/png' ? 'png' : 'jpg'
        const storagePath = `images/${crypto.randomUUID()}.${extension}`
        const { error: storageError } = await storage.upload(storagePath, processed.blob, {
          cacheControl: '31536000',
          contentType: processed.blob.type,
          upsert: false,
        })
        if (storageError) throw storageError

        uploadedPaths.push(storagePath)
        rows.push({
          storage_path: storagePath,
          caption: draft.caption.trim() || null,
          alt_text: draft.altText.trim(),
          width: processed.width,
          height: processed.height,
          sort_order: nextOrder + index,
          created_by: adminSession.userId,
        })
        setUploadProgress({ completed: index + 1, total: drafts.length, fileName: draft.file.name })
      }

      const { data, error } = await supabase
        .from('gallery_images')
        .insert(rows)
        .select(galleryColumns)
      if (error) throw error

      const insertedPhotos = (data ?? []).map((image) => toGalleryPhoto(image as GalleryImageRecord))
      setPhotos((current) => [...current, ...insertedPhotos].sort((a, b) => a.sort_order - b.sort_order))
      setUploadOpen(false)
      setNotice(`${insertedPhotos.length} ${insertedPhotos.length === 1 ? 'photo was' : 'photos were'} added to the gallery.`)
    } catch (error) {
      const reason = getErrorMessage(error, 'Upload failed.')
      if (uploadedPaths.length) {
        const { error: cleanupError } = await storage.remove(uploadedPaths)
        setUploadError(cleanupError
          ? `${reason} Uploaded files could not be cleaned up: ${cleanupError.message}`
          : reason)
      } else {
        setUploadError(reason)
      }
    } finally {
      uploadLock.current = false
      setUploading(false)
    }
  }, [adminSession, photos])

  const saveEdit = async (caption: string, altText: string) => {
    if (!supabase || !editingPhoto || adminSession.status !== 'authorized') return
    setSavingEdit(true)
    setActionError('')
    try {
      const { data, error } = await supabase
        .from('gallery_images')
        .update({ caption: caption || null, alt_text: altText })
        .eq('id', editingPhoto.id)
        .select(galleryColumns)
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('The photo details were not updated.')
      const updatedPhoto = toGalleryPhoto(data as GalleryImageRecord)
      setPhotos((current) => current.map((photo) => photo.id === updatedPhoto.id ? updatedPhoto : photo))
      setEditingPhoto(null)
      setNotice('Photo details updated.')
    } catch (error) {
      setActionError(getErrorMessage(error, 'Photo details could not be saved.'))
    } finally {
      setSavingEdit(false)
    }
  }

  const removePhoto = async () => {
    if (!supabase || !deletingPhoto || adminSession.status !== 'authorized') return
    setDeleting(true)
    setActionError('')
    const storage = supabase.storage.from(GALLERY_BUCKET)
    let backup: Blob | null = null
    let deleteAttempted = false
    let databaseDeleted = false

    try {
      const { data, error: downloadError } = await storage.download(deletingPhoto.storage_path)
      if (downloadError) throw downloadError
      if (!data) throw new Error('The image could not be backed up before removal.')
      backup = data

      deleteAttempted = true
      const { error: storageError } = await storage.remove([deletingPhoto.storage_path])
      if (storageError) throw storageError

      const { data: deleted, error: databaseError } = await supabase
        .from('gallery_images')
        .delete()
        .eq('id', deletingPhoto.id)
        .select('id')
        .maybeSingle()
      if (databaseError) throw databaseError
      if (!deleted) throw new Error('The photo record was not removed.')
      databaseDeleted = true

      const removedIndex = photos.findIndex((photo) => photo.id === deletingPhoto.id)
      setPhotos((current) => current.filter((photo) => photo.id !== deletingPhoto.id))
      setLightboxIndex((current) => {
        if (current === null) return null
        if (current === removedIndex) return null
        return current > removedIndex ? current - 1 : current
      })
      setDeletingPhoto(null)
      setNotice('Photo removed from the gallery.')
    } catch (error) {
      let reason = getErrorMessage(error, 'Photo could not be removed.')
      if (deleteAttempted && backup && !databaseDeleted) {
        const { error: restoreError } = await storage.upload(deletingPhoto.storage_path, backup, {
          cacheControl: '31536000',
          contentType: backup.type || 'application/octet-stream',
          upsert: true,
        })
        reason = restoreError
          ? `${reason} Automatic image recovery also failed: ${restoreError.message}`
          : `${reason} The image file was restored; you can safely retry.`
      }
      setActionError(reason)
    } finally {
      setDeleting(false)
    }
  }

  const reorderPhotos = async (photoId: string, targetId: string) => {
    if (!supabase || adminSession.status !== 'authorized' || ordering) return
    const fromIndex = photos.findIndex((photo) => photo.id === photoId)
    const toIndex = targetId === 'up'
      ? fromIndex - 1
      : targetId === 'down' ? fromIndex + 1 : photos.findIndex((photo) => photo.id === targetId)
    if (fromIndex < 0 || toIndex < 0 || toIndex >= photos.length || fromIndex === toIndex) return

    const previous = photos
    const next = [...photos]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(toIndex, 0, moved)
    const reordered = next.map((photo, index) => ({ ...photo, sort_order: index }))
    setPhotos(reordered)
    setOrdering(true)
    setActionError('')
    try {
      const { error } = await supabase.rpc('reorder_gallery_images', {
        image_ids: reordered.map((photo) => photo.id),
      })
      if (error) throw error
      setNotice('Gallery order saved.')
    } catch (error) {
      setPhotos(previous)
      setActionError(`${getErrorMessage(error, 'The gallery order could not be saved.')} The previous order was restored.`)
    } finally {
      setOrdering(false)
    }
  }

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const selectLightbox = useCallback((index: number) => setLightboxIndex(index), [])

  return (
    <main className="home-shell gallery-page">
      <SiteHeader isAdmin={isAdmin} />

      <section className="gallery-hero" aria-labelledby="gallery-title">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="gallery-hero-copy"
        >
          <p className="eyebrow"><span /> VISUAL JOURNAL / WHISPER COLLECTION</p>
          <h1 id="gallery-title">Setiap momen punya cerita.</h1>
          <h2>Some moments are better kept in frames.</h2>
          <p>Kumpulan momen, potongan cerita, dan hal-hal sederhana yang memiliki arti tersendiri.</p>
        </motion.div>
        <div className="gallery-total" aria-live="polite">
          <span>THE COLLECTION</span>
          <strong>{loading ? '—' : String(photos.length).padStart(2, '0')}</strong>
          <small>{photos.length === 1 ? 'photograph' : 'photographs'}</small>
        </div>
      </section>

      <section className="gallery-collection" aria-label="WHISPER photo collection">
        <div className="gallery-toolbar">
          <div className="gallery-section-title">
            <span className="gallery-section-mark" />
            <span>COLLECTION <i>/</i> {String(photos.length).padStart(2, '0')}</span>
          </div>
          {isAdmin && (
            <button type="button" className="gallery-add-button" onClick={() => {
              setUploadError('')
              setUploadOpen(true)
            }}>
              <Plus size={16} /> ADD PHOTOS
            </button>
          )}
        </div>

        {actionError && <p className="gallery-toast is-error" role="alert">{actionError}</p>}
        {notice && <p className="gallery-toast is-success" role="status">{notice}</p>}

        {loadError ? (
          <div className="gallery-state gallery-error-state" role="alert">
            <Images size={22} />
            <p>{loadError}</p>
            <button type="button" className="secondary-button" onClick={() => void loadPhotos()} disabled={loading}>
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        ) : loading ? (
          <div className="gallery-grid" aria-label="Loading gallery">
            {[0, 1, 2, 3, 4, 5].map((item) => <div className={`gallery-skeleton skeleton-${item % 3}`} key={item} />)}
          </div>
        ) : photos.length === 0 ? (
          <div className="gallery-empty-state">
            <div className="gallery-empty-mark"><Images size={23} /></div>
            <h2>Belum ada momen yang dipajang.</h2>
            <p>Setiap cerita punya waktunya sendiri. Koleksi ini akan bertambah seiring waktu.</p>
            {isAdmin && <button type="button" className="gallery-add-button" onClick={() => setUploadOpen(true)}><Plus size={16} /> ADD PHOTOS</button>}
          </div>
        ) : (
          <div className={`gallery-grid ${isAdmin ? 'gallery-grid-admin' : ''}`}>
            {photos.map((photo, index) => (
              <GalleryImageCard
                key={photo.id}
                photo={photo}
                index={index}
                total={photos.length}
                isAdmin={isAdmin}
                busy={ordering}
                onOpen={() => setLightboxIndex(index)}
                onEdit={() => setEditingPhoto(photo)}
                onDelete={() => setDeletingPhoto(photo)}
                onMove={(draggedId, targetId) => void reorderPhotos(draggedId, targetId)}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} WHISPER · VISUAL JOURNAL</span>
        {isAdmin && <span className="gallery-admin-badge"><ShieldCheck size={13} /> ADMIN MODE</span>}
      </footer>

      {lightboxIndex !== null && photos[lightboxIndex] && (
        <GalleryLightbox
          photos={photos}
          index={lightboxIndex}
          onSelect={selectLightbox}
          onClose={closeLightbox}
        />
      )}
      {uploadOpen && (
        <GalleryUploadModal
          busy={uploading}
          progress={uploadProgress}
          error={uploadError}
          onClose={() => {
            if (!uploading) setUploadOpen(false)
          }}
          onUpload={(drafts) => void handleUpload(drafts)}
        />
      )}
      {editingPhoto && (
        <GalleryEditModal
          photo={editingPhoto}
          busy={savingEdit}
          onClose={() => {
            if (!savingEdit) setEditingPhoto(null)
          }}
          onSave={(caption, altText) => void saveEdit(caption, altText)}
        />
      )}
      {deletingPhoto && (
        <GalleryDeleteModal
          photo={deletingPhoto}
          busy={deleting}
          onClose={() => {
            if (!deleting) setDeletingPhoto(null)
          }}
          onConfirm={() => void removePhoto()}
        />
      )}
    </main>
  )
}
