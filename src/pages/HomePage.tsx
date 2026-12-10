import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useLocation } from 'react-router-dom'
import ConfessionForm from '../components/ConfessionForm'
import ImageSlot from '../components/ImageSlot'
import SiteHeader from '../components/SiteHeader'
import TechnologyIcon from '../components/TechnologyIcon'
import { siteContent, type Project } from '../config/site-content'
import { initMotionEffects } from '../effects/motion'
import { useAdminSession } from '../hooks/useAdminSession'
import { scrollToPortfolioSection } from '../utils/navigation'
import { resolveSkillIconKey } from '../utils/technologyIcons'

const skillCategories = ['Semua', 'Bahasa & Web', 'Backend & Data', 'Tools & Desain'] as const
const orbitSkillIcons = ['html', 'css', 'javascript', 'typescript', 'vite', 'go', 'gin', 'git'] as const

const heroMaskTransition = {
  duration: 0.65,
  ease: [0.22, 1, 0.36, 1] as const,
}

export default function HomePage({ initialSection }: { initialSection?: string }) {
  const adminSession = useAdminSession()
  const location = useLocation()
  const [skillCategory, setSkillCategory] = useState<(typeof skillCategories)[number]>('Semua')
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [activeTechnology, setActiveTechnology] = useState<string | null>(null)
  const [hoveredOrbitSkill, setHoveredOrbitSkill] = useState<string | null>(null)
  const [tabThumb, setTabThumb] = useState({ left: 0, width: 0, opacity: 0 })

  const orbitRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)

  const orbitSkills = orbitSkillIcons
    .map((key) => siteContent.skills.find((skill) => skill.icon === key))
    .filter((skill): skill is (typeof siteContent.skills)[number] => Boolean(skill))

  const hasDirectContact = Boolean(
    siteContent.contact.email ||
      siteContent.contact.linkedin ||
      siteContent.contact.github ||
      siteContent.contact.whatsapp ||
      siteContent.contact.cvUrl,
  )

  useEffect(() => initMotionEffects(), [])

  // Handle cross-page section scroll (e.g. from /gallery or /admin) or initial hash route
  useEffect(() => {
    const stateTarget = (location.state as { scrollTo?: string } | null)?.scrollTo
    const targetId = stateTarget || initialSection
    if (!targetId) return

    let cancelled = false
    const timer = window.setTimeout(() => {
      if (cancelled) return
      window.requestAnimationFrame(() => {
        if (!cancelled) scrollToPortfolioSection(targetId)
      })
    }, 120)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [initialSection, location.state])

  // Pause hero orbit when offscreen or tab is hidden
  useEffect(() => {
    const orbit = orbitRef.current
    if (!orbit) return
    const observer = new IntersectionObserver(([entry]) => {
      orbit.classList.toggle('is-outside-view', !entry.isIntersecting)
    })
    observer.observe(orbit)
    const onVisibility = () => orbit.classList.toggle('is-hidden-tab', document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  // Accessible case study modal: ESC, focus trap, scroll lock, restore focus
  useEffect(() => {
    if (!activeProject) return
    const previous = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProject(null)
        return
      }
      if (event.key === 'Tab' && modalRef.current) {
        const controls = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
        )
        if (!controls.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    const focusTimer = window.setTimeout(() => {
      modalRef.current?.querySelector<HTMLButtonElement>('.project-modal-close')?.focus()
    }, 10)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
      previous?.focus()
    }
  }, [activeProject])

  // Update sliding segmented thumb in Keahlian tabs
  const updateTabThumb = useCallback(() => {
    const container = tabsRef.current
    if (!container) return
    const activeBtn = container.querySelector<HTMLButtonElement>('button.active')
    if (!activeBtn) return
    setTabThumb({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      opacity: 1,
    })
  }, [])

  useLayoutEffect(() => {
    updateTabThumb()
  }, [skillCategory, updateTabThumb])

  useEffect(() => {
    window.addEventListener('resize', updateTabThumb, { passive: true })
    return () => window.removeEventListener('resize', updateTabThumb)
  }, [updateTabThumb])

  const filteredSkills =
    skillCategory === 'Semua'
      ? siteContent.skills
      : siteContent.skills.filter((skill) => skill.category === skillCategory)

  const scrollTo = (id: string) => {
    scrollToPortfolioSection(id)
  }

  const normalizedActiveTech = activeTechnology?.toLowerCase() ?? null

  const projectUsesTech = (project: Project, techName: string | null) => {
    if (!techName) return false
    return project.technologies.some((item) => item.toLowerCase() === techName)
  }

  return (
    <div className="portfolio-shell" id="beranda">
      <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
      <SiteHeader isAdmin={adminSession.status === 'authorized'} />

      <main id="main-content">
        {/* 1. HERO */}
        <section className="portfolio-hero" aria-labelledby="hero-title">
          <div className="hero-copy" data-parallax="-0.04" data-parallax-max="18">
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...heroMaskTransition, delay: 0.04 }}
            >
              <span /> {siteContent.hero.eyebrow}
            </motion.p>

            <h1 id="hero-title" className="hero-headline">
              <span className="hero-mask-line">
                <motion.span
                  className="hero-mask-inner"
                  initial={{ y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ ...heroMaskTransition, delay: 0.12 }}
                >
                  HI I&apos;M FAHRI
                </motion.span>
              </span>
              <span className="hero-mask-line">
                <motion.em
                  className="hero-mask-inner"
                  initial={{ y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ ...heroMaskTransition, delay: 0.22 }}
                >
                  {siteContent.person.roleLine}
                </motion.em>
              </span>
            </h1>

            <motion.p
              className="hero-description"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...heroMaskTransition, delay: 0.32 }}
            >
              {siteContent.person.heroIntro}
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...heroMaskTransition, delay: 0.42 }}
            >
              <button type="button" className="hero-primary" onClick={() => scrollTo('proyek')}>
                Lihat Proyek <ArrowUpRight size={16} />
              </button>
              {siteContent.contact.cvUrl ? (
                <a className="hero-secondary" href={siteContent.contact.cvUrl} download>
                  Unduh CV <ArrowDown size={16} />
                </a>
              ) : siteContent.contact.email ? (
                <a className="hero-secondary" href={`mailto:${siteContent.contact.email}`}>
                  Hubungi <ArrowUpRight size={16} />
                </a>
              ) : (
                <button type="button" className="hero-secondary" onClick={() => scrollTo('kontak')}>
                  Hubungi <ArrowUpRight size={16} />
                </button>
              )}
            </motion.div>
          </div>

          <motion.div
            className="orbit-hero"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Orbit teknologi M. Fahri Ramadhan"
            data-parallax="0.06"
            data-parallax-max="22"
          >
            <div className="orbit-stage" ref={orbitRef}>
              <ImageSlot slot="hero.main" alt="Monogram M. Fahri Ramadhan" eager />
              <div className="orbit-mono" aria-hidden="true">
                <span>{siteContent.person.monogram}</span>
                <small>{hoveredOrbitSkill || 'FR · 2026'}</small>
              </div>

              <svg className="orbit-ring orbit-ring-outer-svg" viewBox="0 0 520 520" width="520" height="520" aria-hidden="true">
                <circle cx="260" cy="260" r="222" />
              </svg>
              <svg className="orbit-ring orbit-ring-inner-svg" viewBox="0 0 520 520" width="520" height="520" aria-hidden="true">
                <circle cx="260" cy="260" r="158" />
              </svg>

              <div className="orbit-rotator" aria-label="Teknologi utama">
                {orbitSkills.map((skill, index) => {
                  const angleDeg = index * (360 / orbitSkills.length) - 90
                  const angleRad = (angleDeg * Math.PI) / 180
                  // Outer ring is r=222 on 520x520 => 42.69% radius from center
                  const leftPct = 50 + 42.69 * Math.cos(angleRad)
                  const topPct = 50 + 42.69 * Math.sin(angleRad)
                  return (
                    <div
                      key={skill.name}
                      className="orbit-node-anchor"
                      style={{ left: `${leftPct.toFixed(2)}%`, top: `${topPct.toFixed(2)}%` }}
                    >
                      <button
                        type="button"
                        className={`orbit-logo-node ${normalizedActiveTech === skill.name.toLowerCase() ? 'is-active' : ''}`}
                        aria-label={skill.name}
                        title={skill.name}
                        onMouseEnter={() => {
                          setHoveredOrbitSkill(skill.name)
                          setActiveTechnology(skill.name)
                        }}
                        onMouseLeave={() => {
                          setHoveredOrbitSkill(null)
                          setActiveTechnology(null)
                        }}
                        onFocus={() => {
                          setHoveredOrbitSkill(skill.name)
                          setActiveTechnology(skill.name)
                        }}
                        onBlur={() => {
                          setHoveredOrbitSkill(null)
                          setActiveTechnology(null)
                        }}
                        onClick={() => scrollTo('keahlian')}
                      >
                        <TechnologyIcon skill={skill} size={22} alwaysColored />
                        <span className="orbit-tooltip" role="tooltip">{skill.name}</span>
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            {siteContent.person.openToWork && (
              <span className="orbit-chip orbit-chip-status">Terbuka untuk peluang kerja</span>
            )}
            {siteContent.person.location && (
              <span className="orbit-chip orbit-chip-location">
                <MapPin size={13} /> {siteContent.person.location}
              </span>
            )}
          </motion.div>
        </section>

        <button type="button" className="hero-scroll" onClick={() => scrollTo('keahlian')}>
          <span>Gulir untuk menjelajahi</span>
          <span className="scroll-line" aria-hidden="true"><i /></span>
          <ArrowDown size={15} aria-hidden="true" />
        </button>

        {/* 2. KEAHLIAN */}
        <section className="skills-section section-block" id="keahlian" aria-labelledby="skills-title">
          <div className="section-heading" data-reveal="up">
            <div>
              <p className="eyebrow"><span /> KEAHLIAN</p>
              <h2 id="skills-title">
                Alat yang saya gunakan untuk <em>membangun.</em>
              </h2>
              <p className="section-intro">
                Teknologi yang saya pakai untuk merancang antarmuka, menyusun layanan backend, dan menjaga alur kerja tim.
              </p>
            </div>
          </div>

          <div
            ref={tabsRef}
            className="skill-tabs segmented-control"
            role="tablist"
            aria-label="Filter kategori keahlian"
          >
            <span
              className="segmented-thumb"
              aria-hidden="true"
              style={{
                transform: `translate3d(${tabThumb.left}px, 0, 0)`,
                width: `${tabThumb.width}px`,
                opacity: tabThumb.opacity,
              }}
            />
            {skillCategories.map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={skillCategory === category}
                className={skillCategory === category ? 'active' : ''}
                key={category}
                onClick={() => setSkillCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="skills-grid" role="tabpanel">
            {filteredSkills.map((skill, index) => {
              const isMatched = normalizedActiveTech === skill.name.toLowerCase()
              const usedInProjects = siteContent.projects.filter((project) =>
                project.technologies.some((tech) => tech.toLowerCase() === skill.name.toLowerCase()),
              )
              return (
                <button
                  type="button"
                  className={`skill-tile ${isMatched ? 'is-highlighted' : ''}`}
                  key={skill.name}
                  style={{ '--skill-delay': `${index * 45}ms` } as React.CSSProperties}
                  onMouseEnter={() => setActiveTechnology(skill.name)}
                  onMouseLeave={() => setActiveTechnology(null)}
                  onFocus={() => setActiveTechnology(skill.name)}
                  onBlur={() => setActiveTechnology(null)}
                >
                  <div className="skill-tile-top">
                    <TechnologyIcon skill={skill} size={32} />
                    {usedInProjects.length > 0 && (
                      <span className="skill-usage-pill" title={`Digunakan pada ${usedInProjects.map((p) => p.title).join(', ')}`}>
                        {usedInProjects.length} proyek
                      </span>
                    )}
                  </div>
                  <span className="skill-name">{skill.name}</span>
                  <small>{skill.note}</small>
                </button>
              )
            })}
          </div>
        </section>

        {/* 3. PROYEK */}
        <section className="projects-section section-block" id="proyek" aria-labelledby="projects-title">
          <div className="section-heading" data-reveal="up">
            <div>
              <p className="eyebrow"><span /> KARYA TERPILIH</p>
              <h2 id="projects-title">
                Proyek yang pernah saya <em>bangun.</em>
              </h2>
              <p className="section-intro">
                Pilihan sistem informasi, layanan backend, dan produk web dari tahap analisis kebutuhan hingga implementasi.
              </p>
            </div>
          </div>

          <div className="projects-stack">
            {siteContent.projects.map((project, index) => {
              const isHighlighted = projectUsesTech(project, normalizedActiveTech)
              return (
                <article
                  key={project.id}
                  className={`project-card ${isHighlighted ? 'is-tech-highlighted' : ''}`}
                  style={{ '--card-index': index } as React.CSSProperties}
                  onMouseEnter={() => {
                    const primaryTech = project.technologies[0] ?? null
                    setActiveTechnology(primaryTech)
                  }}
                  onMouseLeave={() => setActiveTechnology(null)}
                >
                  <div className="project-row">
                    <button
                      type="button"
                      className="project-mockup"
                      onClick={() => setActiveProject(project)}
                      aria-label={`Lihat studi kasus ${project.title}`}
                    >
                      <div className="project-mockup-parallax" data-parallax="0.05" data-parallax-max="20">
                        <ImageSlot slot={project.imageSlot} alt={`Ilustrasi antarmuka proyek ${project.title}`} />
                      </div>
                      <span className="project-mockup-label">
                        Lihat studi kasus <ArrowUpRight size={14} />
                      </span>
                    </button>

                    <div className="project-copy">
                      <div className="project-meta-top">
                        <span className="project-number">0{index + 1}</span>
                        <span className="project-role-tag">{project.role}</span>
                      </div>
                      <h3>{project.title}</h3>
                      <p className="project-desc">{project.description}</p>

                      <div className="project-tech" aria-label={`Teknologi pada ${project.title}`}>
                        {project.technologies.map((technology) => {
                          const iconKey = resolveSkillIconKey(technology)
                          const isTechActive = normalizedActiveTech === technology.toLowerCase()
                          return (
                            <span
                              key={technology}
                              className={`project-tech-chip ${isTechActive ? 'is-highlighted' : ''}`}
                              onMouseEnter={() => setActiveTechnology(technology)}
                              onMouseLeave={() => setActiveTechnology(null)}
                            >
                              {iconKey && (
                                <TechnologyIcon
                                  skill={{ name: technology, icon: iconKey }}
                                  size={15}
                                  alwaysColored
                                />
                              )}
                              <span>{technology}</span>
                            </span>
                          )
                        })}
                      </div>

                      <div className="project-actions">
                        <button
                          type="button"
                          className="project-detail-link"
                          onClick={() => setActiveProject(project)}
                        >
                          Lihat studi kasus <ArrowUpRight size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* 4. PENGALAMAN */}
        <section className="experience-section section-block" id="pengalaman" aria-labelledby="experience-title">
          <div className="experience-layout">
            <aside className="experience-aside" data-reveal="up">
              <p className="eyebrow"><span /> PENGALAMAN &amp; PENDIDIKAN</p>
              <h2 id="experience-title">
                Jejak belajar dan <em>berkontribusi.</em>
              </h2>
              <p className="section-intro">
                Latar pendidikan vokasi, pelatihan akuntansi terapan, dan keterlibatan organisasi kampus.
              </p>

              <div className="education-card">
                <span className="education-icon" aria-hidden="true">
                  <GraduationCap size={20} />
                </span>
                {siteContent.education.map((item) => (
                  <article key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.organization}</p>
                    {item.description && <p className="education-desc">{item.description}</p>}
                    {item.period && <small>{item.period}</small>}
                  </article>
                ))}
              </div>

              {siteContent.training.length > 0 && (
                <div className="training-list">
                  <h3>Pelatihan</h3>
                  {siteContent.training.map(
                    (item) =>
                      item.title && (
                        <p key={item.title}>
                          {item.title}
                          {item.period ? ` · ${item.period}` : ''}
                        </p>
                      ),
                  )}
                </div>
              )}
            </aside>

            <div className="timeline" data-timeline-progress>
              <span className="timeline-track" aria-hidden="true" />
              <span className="timeline-fill" aria-hidden="true" />
              {siteContent.experience.map(
                (item, index) =>
                  item.organization && (
                    <article className="timeline-item" key={`${item.organization}-${item.title}`} data-reveal="up">
                      <span className="timeline-number">0{index + 1}</span>
                      <div className="timeline-body">
                        <h3>{item.title}</h3>
                        <p className="timeline-org">
                          <BriefcaseBusiness size={14} aria-hidden="true" /> {item.organization}
                        </p>
                        {item.description && <p className="timeline-description">{item.description}</p>}
                        {item.period && <small>{item.period}</small>}
                      </div>
                    </article>
                  ),
              )}
            </div>
          </div>
        </section>

        {/* 5. TENTANG */}
        <section className="about-section section-block" id="tentang" aria-labelledby="about-title">
          <div className="about-portrait" data-reveal="up">
            <ImageSlot slot="about.maker" alt="Ilustrasi analisis sistem dan monogram M. Fahri Ramadhan" />
          </div>
          <div className="about-copy" data-reveal="up">
            <p className="eyebrow"><span /> TENTANG SAYA</p>
            <h2 id="about-title">
              Membangun dengan cara yang <em>terukur dan manusiawi.</em>
            </h2>
            <p className="about-bio">{siteContent.person.bio}</p>

            <ul className="value-list" aria-label="Nilai kerja">
              {siteContent.about.values.map((value, index) => (
                <li key={value.title} className="value-list-item">
                  <span className="value-index">0{index + 1}</span>
                  <div>
                    <h3>{value.title}</h3>
                    <p>{value.copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6. SARAN / KRITIK / CERITA */}
        <section className="feedback-section section-block" id="kontak-feedback" aria-labelledby="feedback-title">
          <div className="feedback-intro" data-reveal="up">
            <p className="eyebrow"><span /> {siteContent.feedback.eyebrow}</p>
            <h2 id="feedback-title">{siteContent.feedback.title}</h2>
            <p className="section-intro">{siteContent.feedback.intro}</p>

            <ul className="feedback-principles-list" aria-label="Prinsip ruang pesan anonim">
              <li>
                <span className="principle-num">01</span>
                <EyeOff size={16} className="principle-line-icon" aria-hidden="true" />
                <div>
                  <strong>Anonim</strong>
                  <span>Tanpa nama atau identitas pengirim.</span>
                </div>
              </li>
              <li>
                <span className="principle-num">02</span>
                <ShieldCheck size={16} className="principle-line-icon" aria-hidden="true" />
                <div>
                  <strong>Aman</strong>
                  <span>Pesan tersimpan privat dan hanya dibaca pemilik ruang.</span>
                </div>
              </li>
              <li>
                <span className="principle-num">03</span>
                <HeartHandshake size={16} className="principle-line-icon" aria-hidden="true" />
                <div>
                  <strong>Tanpa Dihakimi</strong>
                  <span>Ruang terbuka untuk saran, kritik, dan cerita.</span>
                </div>
              </li>
            </ul>

            <details className="feedback-disclosure">
              <summary>
                <span>Tentang WHISPER</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </summary>
              <p>{siteContent.aboutWhisper}</p>
            </details>
          </div>

          <ConfessionForm />
        </section>

        {/* 7. KONTAK */}
        <section className="contact-section section-block" id="kontak" aria-labelledby="contact-title">
          <p className="eyebrow" data-reveal="up"><span /> KONTAK</p>
          <h2 id="contact-title" data-reveal="up">
            Mari <em>berkolaborasi.</em>
          </h2>
          {hasDirectContact ? (
            <>
              <p className="contact-subtitle">
                Terbuka untuk diskusi proyek, analisis sistem, maupun kolaborasi pengembangan aplikasi web.
              </p>
              <div className="contact-actions">
                {siteContent.contact.email && (
                  <a href={`mailto:${siteContent.contact.email}`}>
                    <Mail size={16} /> Email
                  </a>
                )}
                {siteContent.contact.linkedin && (
                  <a href={siteContent.contact.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn <ArrowUpRight size={16} />
                  </a>
                )}
                {siteContent.contact.github && (
                  <a href={siteContent.contact.github} target="_blank" rel="noreferrer">
                    GitHub <ArrowUpRight size={16} />
                  </a>
                )}
                {siteContent.contact.whatsapp && (
                  <a href={siteContent.contact.whatsapp} target="_blank" rel="noreferrer">
                    WhatsApp <ArrowUpRight size={16} />
                  </a>
                )}
                {siteContent.contact.cvUrl && (
                  <a href={siteContent.contact.cvUrl} download>
                    Unduh CV <ArrowDown size={16} />
                  </a>
                )}
              </div>
            </>
          ) : (
            <div className="contact-fallback-card">
              <p>
                Cara tercepat menghubungi saya: kirim lewat form di atas.
              </p>
              <button
                type="button"
                className="hero-primary"
                onClick={() => scrollTo('kontak-feedback')}
              >
                <MessageSquareHeart size={16} /> Tulis pesan lewat form
              </button>
            </div>
          )}
        </section>
      </main>

      {/* 8. FOOTER */}
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-identity">
            <a
              href="#beranda"
              className="footer-brand-pill"
              onClick={(event) => {
                event.preventDefault()
                scrollTo('beranda')
              }}
            >
              <span className="brand-monogram" aria-hidden="true">{siteContent.person.monogram}</span>
              <span>{siteContent.person.name}</span>
            </a>
            <p className="footer-tagline">System &amp; Business Analyst · Web Application Builder</p>
          </div>

          <nav className="footer-nav" aria-label="Navigasi footer">
            <a href="#beranda" onClick={(e) => { e.preventDefault(); scrollTo('beranda') }}>Beranda</a>
            <a href="#keahlian" onClick={(e) => { e.preventDefault(); scrollTo('keahlian') }}>Keahlian</a>
            <a href="#proyek" onClick={(e) => { e.preventDefault(); scrollTo('proyek') }}>Proyek</a>
            <a href="#pengalaman" onClick={(e) => { e.preventDefault(); scrollTo('pengalaman') }}>Pengalaman</a>
            <a href="#tentang" onClick={(e) => { e.preventDefault(); scrollTo('tentang') }}>Tentang</a>
            <a href="#kontak" onClick={(e) => { e.preventDefault(); scrollTo('kontak') }}>Kontak</a>
            <a href="#/gallery">Gallery</a>
            <a href="#/admin">Admin</a>
          </nav>

          <div className="footer-meta">
            <button
              className="footer-top"
              type="button"
              onClick={() => scrollTo('beranda')}
            >
              <ArrowUp size={14} aria-hidden="true" />
              <span>Kembali ke atas</span>
            </button>
            <p className="footer-copyright">{siteContent.footer}</p>
          </div>
        </div>

        <div className="footer-watermark-wrap" aria-hidden="true">
          <span className="footer-watermark" data-parallax="-0.04" data-parallax-max="16">
            {siteContent.person.monogram}
          </span>
        </div>
      </footer>

      {/* MODAL STUDI KASUS PROYEK */}
      {activeProject && (
        <div
          className="project-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveProject(null)
          }}
        >
          <motion.section
            ref={modalRef}
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="project-modal-close"
              onClick={() => setActiveProject(null)}
              aria-label="Tutup studi kasus"
            >
              <X size={18} />
            </button>
            <p className="eyebrow"><span /> STUDI KASUS</p>
            <h2 id="project-modal-title">{activeProject.title}</h2>
            <p className="project-modal-role">{activeProject.role}</p>

            <div className="project-modal-grid">
              {activeProject.problem && (
                <article>
                  <span className="modal-step-num">01</span>
                  <h3>Masalah</h3>
                  <p>{activeProject.problem}</p>
                </article>
              )}
              {activeProject.solution && (
                <article>
                  <span className="modal-step-num">02</span>
                  <h3>Solusi</h3>
                  <p>{activeProject.solution}</p>
                </article>
              )}
              {activeProject.technologies.length > 0 && (
                <article>
                  <span className="modal-step-num">03</span>
                  <h3>Teknologi</h3>
                  <div className="project-tech modal-tech-list">
                    {activeProject.technologies.map((tech) => {
                      const iconKey = resolveSkillIconKey(tech)
                      return (
                        <span key={tech} className="project-tech-chip">
                          {iconKey && <TechnologyIcon skill={{ name: tech, icon: iconKey }} size={15} alwaysColored />}
                          <span>{tech}</span>
                        </span>
                      )
                    })}
                  </div>
                </article>
              )}
              {activeProject.outcome && (
                <article>
                  <span className="modal-step-num">04</span>
                  <h3>Hasil</h3>
                  <p>{activeProject.outcome}</p>
                </article>
              )}
            </div>

            {(activeProject.demoUrl || activeProject.repoUrl) && (
              <div className="project-modal-links">
                {activeProject.demoUrl && (
                  <a href={activeProject.demoUrl} target="_blank" rel="noreferrer">
                    Demo Langsung <ArrowUpRight size={15} />
                  </a>
                )}
                {activeProject.repoUrl && (
                  <a href={activeProject.repoUrl} target="_blank" rel="noreferrer">
                    Repositori <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            )}
          </motion.section>
        </div>
      )}
    </div>
  )
}
