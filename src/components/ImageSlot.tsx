export type ImageSlotName =
  | 'hero.main'
  | 'projects.scholarcomp'
  | 'projects.hris'
  | 'projects.drebook'
  | 'projects.whisper'
  | 'about.maker'

type Props = {
  slot: ImageSlotName
  alt: string
  className?: string
  eager?: boolean
}

function AboutEditorialArtwork({ alt }: { alt: string }) {
  return (
    <div className="image-slot-fallback image-slot-about-artwork" role="img" aria-label={alt}>
      <svg viewBox="0 0 440 540" width="440" height="540" className="about-artwork-svg" aria-hidden="true">
        <defs>
          <linearGradient id="aboutPaper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--artwork-a)" />
            <stop offset="100%" stopColor="var(--artwork-b)" />
          </linearGradient>
          <linearGradient id="aboutGlass" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.04" />
          </linearGradient>
          <pattern id="aboutGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="var(--border-strong)" strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>
        </defs>

        <rect width="440" height="540" fill="url(#aboutPaper)" />
        <rect width="440" height="540" fill="url(#aboutGrid)" opacity="0.65" />

        {/* Architectural blueprint framing */}
        <line x1="48" y1="0" x2="48" y2="540" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 5" />
        <line x1="392" y1="0" x2="392" y2="540" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 5" />
        <line x1="0" y1="88" x2="440" y2="88" stroke="var(--border)" strokeWidth="1" />
        <line x1="0" y1="452" x2="440" y2="452" stroke="var(--border)" strokeWidth="1" />

        {/* Layered squircle card representing structured analysis */}
        <rect x="74" y="108" width="292" height="324" rx="44" fill="url(#aboutGlass)" stroke="var(--border-strong)" strokeWidth="1.2" />
        <rect x="94" y="128" width="252" height="284" rx="30" fill="var(--surface-solid)" fillOpacity="0.65" stroke="var(--border)" strokeWidth="1" />

        {/* Stylized portrait silhouette + system nodes */}
        <circle cx="220" cy="212" r="46" fill="var(--accent-wash)" stroke="var(--accent)" strokeWidth="1.4" />
        <path
          d="M142 356c0-41 34.9-70 78-70s78 29 78 70"
          fill="var(--accent-wash)"
          stroke="var(--accent)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Monogram mark & spec ticks */}
        <text
          x="220"
          y="224"
          textAnchor="middle"
          fontFamily="'Instrument Serif', Georgia, serif"
          fontStyle="italic"
          fontSize="36"
          fill="var(--text)"
        >
          FR
        </text>

        {/* System flow nodes */}
        <g stroke="var(--accent)" strokeWidth="1.1" fill="var(--surface-solid)">
          <line x1="118" y1="168" x2="174" y2="202" strokeDasharray="3 3" strokeOpacity="0.6" />
          <line x1="322" y1="168" x2="266" y2="202" strokeDasharray="3 3" strokeOpacity="0.6" />
          <line x1="118" y1="364" x2="170" y2="332" strokeDasharray="3 3" strokeOpacity="0.6" />
          <circle cx="118" cy="168" r="6" />
          <circle cx="322" cy="168" r="6" />
          <circle cx="118" cy="364" r="6" />
          <circle cx="322" cy="364" r="5" fill="var(--accent)" />
        </g>

        {/* Bottom specification caption inside frame */}
        <text x="116" y="394" fontFamily="monospace" fontSize="10" letterSpacing="2" fill="var(--muted)">
          SYSTEM / BUSINESS ANALYSIS
        </text>
        <text x="74" y="68" fontFamily="monospace" fontSize="10" letterSpacing="2.4" fill="var(--muted)">
          PORTFOLIO · ID 01
        </text>
        <text x="366" y="482" textAnchor="end" fontFamily="monospace" fontSize="10" letterSpacing="2.2" fill="var(--muted)">
          M. FAHRI RAMADHAN
        </text>
      </svg>
    </div>
  )
}

function ProjectWireframeFallback({ slot, alt }: { slot: ImageSlotName; alt: string }) {
  return (
    <div className="image-slot-fallback image-slot-project-wireframe" role="img" aria-label={alt}>
      <svg viewBox="0 0 640 400" width="640" height="400" className="project-wireframe-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`bg-${slot}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--artwork-a)" />
            <stop offset="100%" stopColor="var(--artwork-b)" />
          </linearGradient>
        </defs>
        <rect width="640" height="400" fill={`url(#bg-${slot})`} />

        {/* Browser chrome inside SVG */}
        <rect x="44" y="38" width="552" height="324" rx="20" fill="var(--surface-solid)" fillOpacity="0.88" stroke="var(--border-strong)" strokeWidth="1.2" />
        <line x1="44" y1="78" x2="596" y2="78" stroke="var(--border)" strokeWidth="1" />
        <circle cx="68" cy="58" r="4.5" fill="var(--accent)" />
        <circle cx="84" cy="58" r="4.5" fill="var(--border-strong)" />
        <circle cx="100" cy="58" r="4.5" fill="var(--border-strong)" />
        <rect x="190" y="49" width="260" height="18" rx="9" fill="var(--surface-raised)" stroke="var(--border)" />

        {slot === 'projects.scholarcomp' && (
          <g>
            {/* Filter bar + 2x2 scholarship & competition cards */}
            <rect x="74" y="100" width="110" height="24" rx="12" fill="var(--accent-wash)" stroke="var(--accent)" strokeOpacity="0.45" />
            <rect x="194" y="100" width="90" height="24" rx="12" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="294" y="100" width="90" height="24" rx="12" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="74" y="142" width="236" height="92" rx="14" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="92" y="160" width="84" height="10" rx="5" fill="var(--accent)" fillOpacity="0.6" />
            <rect x="92" y="182" width="176" height="8" rx="4" fill="var(--border-strong)" />
            <rect x="92" y="200" width="132" height="8" rx="4" fill="var(--border)" />
            <rect x="330" y="142" width="236" height="92" rx="14" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="348" y="160" width="94" height="10" rx="5" fill="var(--accent)" fillOpacity="0.45" />
            <rect x="348" y="182" width="168" height="8" rx="4" fill="var(--border-strong)" />
            <rect x="348" y="200" width="110" height="8" rx="4" fill="var(--border)" />
            <rect x="74" y="250" width="492" height="86" rx="14" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="94" y="274" width="140" height="10" rx="5" fill="var(--border-strong)" />
            <rect x="94" y="296" width="280" height="8" rx="4" fill="var(--border)" />
            <rect x="466" y="278" width="78" height="28" rx="14" fill="var(--accent-wash)" stroke="var(--accent)" strokeOpacity="0.5" />
          </g>
        )}

        {slot === 'projects.hris' && (
          <g>
            {/* Sidebar + structured HR records & API endpoints */}
            <rect x="68" y="98" width="124" height="242" rx="12" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="84" y="118" width="92" height="12" rx="6" fill="var(--accent)" fillOpacity="0.55" />
            <rect x="84" y="146" width="76" height="8" rx="4" fill="var(--border-strong)" />
            <rect x="84" y="168" width="84" height="8" rx="4" fill="var(--border)" />
            <rect x="84" y="190" width="68" height="8" rx="4" fill="var(--border)" />
            <rect x="212" y="98" width="356" height="64" rx="12" fill="var(--accent-wash)" stroke="var(--accent)" strokeOpacity="0.38" />
            <rect x="232" y="118" width="120" height="10" rx="5" fill="var(--accent)" fillOpacity="0.65" />
            <rect x="232" y="138" width="220" height="8" rx="4" fill="var(--border-strong)" />
            {[0, 1, 2].map((row) => (
              <g key={row} transform={`translate(0, ${row * 54})`}>
                <rect x="212" y="178" width="356" height="42" rx="10" fill="var(--surface-raised)" stroke="var(--border)" />
                <circle cx="238" cy="199" r="10" fill="var(--accent-wash)" stroke="var(--accent)" strokeOpacity="0.5" />
                <rect x="260" y="194" width="140" height="9" rx="4.5" fill="var(--border-strong)" />
                <rect x="488" y="190" width="62" height="18" rx="9" fill="var(--surface-solid)" stroke="var(--border)" />
              </g>
            ))}
          </g>
        )}

        {slot === 'projects.drebook' && (
          <g>
            {/* Operational booking & ledger timeline grid */}
            <rect x="74" y="100" width="492" height="44" rx="12" fill="var(--surface-raised)" stroke="var(--border)" />
            <rect x="94" y="117" width="120" height="10" rx="5" fill="var(--accent)" fillOpacity="0.6" />
            <rect x="448" y="112" width="98" height="20" rx="10" fill="var(--accent-wash)" stroke="var(--accent)" strokeOpacity="0.45" />
            {[0, 1, 2, 3].map((col) => (
              <g key={col} transform={`translate(${col * 126}, 0)`}>
                <rect x="74" y="162" width="114" height="174" rx="12" fill="var(--surface-raised)" stroke="var(--border)" />
                <rect x="88" y="180" width="54" height="8" rx="4" fill="var(--accent)" fillOpacity="0.5" />
                <rect x="88" y="204" width="84" height="36" rx="8" fill="var(--surface-solid)" stroke="var(--border)" />
                <rect x="88" y="252" width="84" height="36" rx="8" fill="var(--surface-solid)" stroke="var(--border)" />
                <rect x="88" y="300" width="66" height="20" rx="10" fill="var(--accent-wash)" />
              </g>
            ))}
          </g>
        )}

        {slot === 'projects.whisper' && (
          <g>
            {/* Segmented control + glass confession composer wireframe */}
            <rect x="130" y="102" width="380" height="240" rx="22" fill="var(--surface-raised)" stroke="var(--border-strong)" />
            <rect x="164" y="124" width="312" height="32" rx="16" fill="var(--surface-solid)" stroke="var(--border)" />
            <rect x="169" y="128" width="98" height="24" rx="12" fill="var(--accent-wash)" stroke="var(--accent)" strokeOpacity="0.55" />
            <rect x="164" y="172" width="312" height="102" rx="14" fill="var(--surface-solid)" stroke="var(--border)" />
            <rect x="184" y="192" width="190" height="9" rx="4.5" fill="var(--border-strong)" />
            <rect x="184" y="212" width="236" height="8" rx="4" fill="var(--border)" />
            <rect x="164" y="290" width="312" height="34" rx="17" fill="var(--accent)" fillOpacity="0.72" />
          </g>
        )}
      </svg>
    </div>
  )
}

export default function ImageSlot({ slot, alt, className = '', eager = false }: Props) {
  const sources: Partial<Record<ImageSlotName, string>> = {}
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
      ) : slot === 'about.maker' ? (
        <AboutEditorialArtwork alt={alt} />
      ) : slot.startsWith('projects.') ? (
        <ProjectWireframeFallback slot={slot} alt={alt} />
      ) : (
        <div className="image-slot-fallback" role="img" aria-label={alt}>
          <span className="fallback-orbit" />
          <span className="fallback-grain" />
        </div>
      )}
    </div>
  )
}
