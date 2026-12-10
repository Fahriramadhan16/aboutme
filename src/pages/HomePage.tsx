import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, GraduationCap, Mail, MapPin } from 'lucide-react'
import ConfessionForm from '../components/ConfessionForm'
import ImageSlot from '../components/ImageSlot'
import SiteHeader from '../components/SiteHeader'
import TechnologyIcon from '../components/TechnologyIcon'
import { useAdminSession } from '../hooks/useAdminSession'
import { siteContent, type Project } from '../config/site-content'
import { initMotionEffects } from '../effects/motion'

const categories = ['Semua', 'Bahasa & Web', 'Backend & Data', 'Tools & Desain'] as const

export default function HomePage() {
  const adminSession = useAdminSession()
  const [skillCategory, setSkillCategory] = useState<(typeof categories)[number]>('Semua')
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [activeTechnology, setActiveTechnology] = useState<string | null>(null)
  const modalRef = useRef<HTMLElement>(null)
  const orbitRef = useRef<HTMLDivElement>(null)

  useEffect(() => initMotionEffects(), [])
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

  useEffect(() => {
    if (!activeProject) return
    const previous = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveProject(null)
      if (event.key === 'Tab' && modalRef.current) {
        const controls = Array.from(modalRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'))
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
    window.setTimeout(() => modalRef.current?.querySelector<HTMLButtonElement>('button')?.focus(), 0)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
      previous?.focus()
    }
  }, [activeProject])

  const filteredSkills = skillCategory === 'Semua'
    ? siteContent.skills
    : siteContent.skills.filter((skill) => skill.category === skillCategory)

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <main className="portfolio-shell" id="beranda">
      <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
      <SiteHeader isAdmin={adminSession.status === 'authorized'} />

      <section className="portfolio-hero" aria-labelledby="hero-title" id="main-content">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow"><span /> PORTOFOLIO / SYSTEM &amp; BUSINESS ANALYSIS</p>
          <h1 id="hero-title">
            HI I'M FAHRI
            <em>{siteContent.person.roleLine}</em>
          </h1>
          <p className="hero-description">{siteContent.person.bio}</p>
          <div className="hero-actions">
            <button type="button" className="hero-primary" onClick={() => scrollTo('proyek')}>
              Lihat Proyek <ArrowUpRight size={16} />
            </button>
            {siteContent.contact.cvUrl ? (
              <a className="hero-secondary" href={siteContent.contact.cvUrl} download>Unduh CV <ArrowDown size={16} /></a>
            ) : siteContent.contact.email ? (
              <a className="hero-secondary" href={`mailto:${siteContent.contact.email}`}>Hubungi <ArrowUpRight size={16} /></a>
            ) : (
              <button type="button" className="hero-secondary" onClick={() => scrollTo('kontak')}>Hubungi <ArrowUpRight size={16} /></button>
            )}
          </div>
        </motion.div>

        <motion.div
          className="orbit-hero"
          initial={{ opacity: 0, scale: .96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: .8, delay: .12, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Orbit keahlian M. Fahri Ramadhan"
        >
          <div className="orbit-stage" ref={orbitRef}>
            <ImageSlot slot="hero.main" alt="Ilustrasi monogram M. Fahri Ramadhan" eager />
            <div className="orbit-mono" aria-hidden="true">{siteContent.person.monogram}</div>
            <svg className="orbit-ring orbit-ring-outer" viewBox="0 0 360 360" width="360" height="360" aria-hidden="true">
              <circle cx="180" cy="180" r="150" />
              {['SA', 'BA', 'WEB', 'GO', 'GIT', 'UX'].map((label, index) => {
                const angle = (index * 60 - 90) * Math.PI / 180
                const x = 180 + 150 * Math.cos(angle)
                const y = 180 + 150 * Math.sin(angle)
                return <g key={label} transform={`translate(${x} ${y})`}><circle r="23" /><text textAnchor="middle" dominantBaseline="central">{label}</text></g>
              })}
            </svg>
            <svg className="orbit-ring orbit-ring-inner" viewBox="0 0 360 360" width="360" height="360" aria-hidden="true">
              <circle cx="180" cy="180" r="112" />
            </svg>
          </div>
          {siteContent.person.openToWork && <span className="orbit-chip orbit-chip-status">Open to work</span>}
          {siteContent.person.location && (
            <span className="orbit-chip orbit-chip-location"><MapPin size={13} /> {siteContent.person.location}</span>
          )}
        </motion.div>
      </section>

      <button type="button" className="hero-scroll" onClick={() => scrollTo('keahlian')}>
        <span>Scroll untuk menjelajahi</span><span className="scroll-line"><i /></span><ArrowDown size={15} />
      </button>

      <section className="skills-section section-block" id="keahlian" aria-labelledby="skills-title" data-reveal="up">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span /> KEAHLIAN</p>
            <h2 id="skills-title">Alat yang digunakan untuk <em>membangun.</em></h2>
          </div>
        </div>
        <div className="skill-tabs" role="tablist" aria-label="Filter keahlian">
          {categories.map((category) => (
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
          {filteredSkills.map((skill, index) => (
            <button
              type="button"
              className={`skill-tile ${activeTechnology === skill.name ? 'is-highlighted' : ''}`}
              key={skill.name}
              style={{ '--skill-delay': `${index * 50}ms` } as React.CSSProperties}
              onMouseEnter={() => setActiveTechnology(skill.name)}
              onMouseLeave={() => setActiveTechnology(null)}
              onFocus={() => setActiveTechnology(skill.name)}
              onBlur={() => setActiveTechnology(null)}
            >
              <TechnologyIcon skill={skill} />
              <span className="skill-name">{skill.name}</span>
              <small>{skill.note}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="projects-section section-block" id="proyek" aria-labelledby="projects-title" data-reveal="up">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span /> SELECTED WORK</p>
            <h2 id="projects-title">Proyek terpilih.</h2>
          </div>
        </div>
        <div className="projects-list">
          {siteContent.projects.map((project, index) => (
            <motion.article
              layout
              className="project-row"
              key={project.id}
              onMouseEnter={() => setActiveTechnology(project.technologies.find((technology) => technology !== 'Supabase') || null)}
              onMouseLeave={() => setActiveTechnology(null)}
              data-reveal="up"
            >
              <button type="button" className="project-mockup" onClick={() => setActiveProject(project)} aria-label={`Buka detail ${project.title}`}>
                <ImageSlot slot={project.imageSlot} alt={`Mockup abstrak untuk proyek ${project.title}`} />
                <span className="project-mockup-label">Lihat studi kasus <ArrowUpRight size={14} /></span>
                <span className={`mockup-browser mockup-${project.id}`} aria-hidden="true">
                  <i /><i /><i />
                  <b>{project.title}</b>
                </span>
              </button>
              <div className="project-copy">
                <span className="project-number">0{index + 1}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <dl>
                  <div><dt>Peran</dt><dd>{project.role}</dd></div>
                </dl>
                <div className="project-tech">
                  {project.technologies.map((technology) => (
                    <span
                      className={activeTechnology === technology ? 'is-highlighted' : ''}
                      key={technology}
                      onMouseEnter={() => setActiveTechnology(technology)}
                      onMouseLeave={() => setActiveTechnology(null)}
                    >
                      {technology}
                    </span>
                  ))}
                </div>
                <button type="button" className="project-detail-link" onClick={() => setActiveProject(project)}>
                  Baca ringkasan <ArrowUpRight size={15} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="experience-section section-block" id="pengalaman" aria-labelledby="experience-title" data-reveal="up">
        <div className="experience-layout">
          <aside className="experience-aside">
            <p className="eyebrow"><span /> PENGALAMAN &amp; PENDIDIKAN</p>
            <h2 id="experience-title">Jejak belajar dan berkontribusi.</h2>
            <div className="education-card">
              <GraduationCap size={20} />
              {siteContent.education.map((item) => (
                <article key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.organization}</p>
                  {item.period && <small>{item.period}</small>}
                </article>
              ))}
            </div>
            {siteContent.training.length > 0 && (
              <div className="training-list">
                <h3>Pelatihan</h3>
                {siteContent.training.map((item) => item.title && (
                  <p key={item.title}>{item.title}{item.period ? ` · ${item.period}` : ''}</p>
                ))}
              </div>
            )}
          </aside>
          <div className="timeline">
            {siteContent.experience.map((item, index) => item.organization && (
              <article className="timeline-item" key={`${item.organization}-${item.title}`} data-reveal="up">
                <span className="timeline-number">0{index + 1}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p className="timeline-org"><BriefcaseBusiness size={14} /> {item.organization}</p>
                  {item.description && <p className="timeline-description">{item.description}</p>}
                  {item.period && <small>{item.period}</small>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section section-block" aria-labelledby="about-title" data-reveal="up">
        <div className="about-portrait">
          <ImageSlot slot="about.maker" alt="Ilustrasi portofolio M. Fahri Ramadhan" />
        </div>
        <div className="about-copy">
          <p className="eyebrow"><span /> TENTANG SAYA</p>
          <h2 id="about-title">Membangun dengan cara yang <em>terukur dan manusiawi.</em></h2>
          <p>{siteContent.person.bio}</p>
          <div className="value-grid">
            {siteContent.about.values.map((value) => (
              <article key={value.title}>
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="feedback-section section-block" id="kontak-feedback" aria-labelledby="feedback-title" data-reveal="up">
        <div className="feedback-intro">
          <p className="eyebrow"><span /> SARAN • KRITIK • CERITA</p>
          <h2 id="feedback-title">{siteContent.feedback.title}</h2>
          <p>{siteContent.feedback.intro}</p>
          <div className="feedback-principles">
            <span>Anonim</span><span>Aman</span><span>Tanpa Dihakimi</span>
          </div>
          <details className="feedback-disclosure">
            <summary>Tentang WHISPER <ArrowUpRight size={15} /></summary>
            <p>{siteContent.aboutWhisper}</p>
          </details>
        </div>
        <ConfessionForm />
      </section>

      <section className="contact-section section-block" id="kontak" aria-labelledby="contact-title" data-reveal="up">
        <p className="eyebrow"><span /> KONTAK</p>
        <h2 id="contact-title">Mari berkolaborasi.</h2>
        <div className="contact-actions">
          {siteContent.contact.email && <a href={`mailto:${siteContent.contact.email}`}><Mail size={16} /> Email</a>}
          {siteContent.contact.linkedin && <a href={siteContent.contact.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} /></a>}
          {siteContent.contact.github && <a href={siteContent.contact.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>}
          {siteContent.contact.whatsapp && <a href={siteContent.contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={16} /></a>}
          {siteContent.contact.cvUrl && <a href={siteContent.contact.cvUrl} download>Unduh CV <ArrowDown size={16} /></a>}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <a href="#beranda" className="footer-wordmark" aria-label="Beranda">{siteContent.person.monogram}</a>
          <div>
            <nav aria-label="Footer navigation">
              <a href="#beranda">Beranda</a>
              <a href="#keahlian">Keahlian</a>
              <a href="#proyek">Proyek</a>
              <a href="#pengalaman">Pengalaman</a>
              <a href="#kontak">Kontak</a>
              <a href="#/gallery">Gallery</a>
              <a href="#/admin">Admin</a>
            </nav>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top <ArrowUpRight size={14} /></button>
          </div>
        </div>
        <p>{siteContent.footer}</p>
      </footer>

      {activeProject && (
        <div className="project-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActiveProject(null)
        }}>
          <motion.section
            ref={modalRef}
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 12, scale: .98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: .28 }}
          >
            <button type="button" className="project-modal-close" onClick={() => setActiveProject(null)} aria-label="Tutup detail proyek">×</button>
            <p className="eyebrow"><span /> STUDI KASUS</p>
            <h2 id="project-modal-title">{activeProject.title}</h2>
            <div className="project-modal-grid">
              {activeProject.description && <article><h3>Ringkasan</h3><p>{activeProject.description}</p></article>}
              {activeProject.role && <article><h3>Peran</h3><p>{activeProject.role}</p></article>}
              {activeProject.technologies.length > 0 && <article><h3>Teknologi</h3><p>{activeProject.technologies.join(', ')}</p></article>}
            </div>
            {(activeProject.demoUrl || activeProject.repoUrl) && (
              <div className="project-modal-links">
                {activeProject.demoUrl && <a href={activeProject.demoUrl} target="_blank" rel="noreferrer">Demo <ArrowUpRight size={15} /></a>}
                {activeProject.repoUrl && <a href={activeProject.repoUrl} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={15} /></a>}
              </div>
            )}
          </motion.section>
        </div>
      )}
    </main>
  )
}
