export type GalleryImageRecord = {
  id: string
  storage_path: string
  caption: string | null
  alt_text: string
  width: number
  height: number
  sort_order: number
  created_at: string
  created_by?: string | null
}

export type GalleryPhoto = GalleryImageRecord & {
  publicUrl: string
}

export type GalleryDraft = {
  id: string
  file: File
  previewUrl: string
  caption: string
  altText: string
}

export type ProcessedGalleryImage = {
  blob: Blob
  width: number
  height: number
}
