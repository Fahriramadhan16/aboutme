type Props = {
  slot:
    | 'hero.main'
    | 'projects.scholarcomp'
    | 'projects.hris'
    | 'projects.drebook'
    | 'projects.whisper'
    | 'about.maker'
  alt: string
  className?: string
  eager?: boolean
}

export default function ImageSlot({ slot, alt, className = '', eager = false }: Props) {
  const sources: Partial<Record<Props['slot'], string>> = {}
  const source = sources[slot]

  return (
    <div className={`image-slot image-slot-${slot.replace('.', '-')} ${className}`}>
      {source ? (
        <picture>
          <source srcSet={source.replace(/\.(jpg|jpeg|png)$/i, '.avif')} type="image/avif" />
          <source srcSet={source.replace(/\.(jpg|jpeg|png)$/i, '.webp')} type="image/webp" />
          <img
            src={source}
            alt={alt}
            width="1280"
            height="1600"
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : 'auto'}
            decoding="async"
          />
        </picture>
      ) : (
        <div className="image-slot-fallback" role="img" aria-label={alt}>
          <span className="fallback-orbit" />
          <span className="fallback-grain" />
        </div>
      )}
    </div>
  )
}
