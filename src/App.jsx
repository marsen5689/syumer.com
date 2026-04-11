import { useEffect, useRef, useState } from 'react'
import { profile, projects, seo, emojiSets, designWorks } from './data/siteContent'
import { Player } from '@lottiefiles/react-lottie-player'
import './styles.css'

function App() {
  const [openProjectIds, setOpenProjectIds] = useState(projects[0]?.id ? [projects[0].id] : [])
  const titleRef = useRef(null)
  const [mobileContactMode, setMobileContactMode] = useState('email')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)')
    setIsMobile(mq.matches)
    const handler = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    document.title = seo.title
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', seo.description)
  }, [])

  useEffect(() => {
    // Only add cursor parallax on non-touch devices
    if (window.matchMedia('(hover: none)').matches) return

    const root = document.documentElement

    const handlePointerMove = (event) => {
      const x = event.clientX / window.innerWidth
      const y = event.clientY / window.innerHeight
      const moveX = (x - 0.5) * 46
      const moveY = (y - 0.5) * 34
      root.style.setProperty('--mx', `${moveX}px`)
      root.style.setProperty('--my', `${moveY}px`)
      root.style.setProperty('--mouse-x', `${event.clientX}px`)
      root.style.setProperty('--mouse-y', `${event.clientY}px`)
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  // Fit title to exactly 100vw by adjusting font-size
  useEffect(() => {
    const fitTitle = () => {
      const el = titleRef.current
      if (!el) return

      // Clone into body (fixed/hidden) to measure true text width
      // without container constraints
      const clone = el.cloneNode(true)
      clone.style.cssText = [
        'position:fixed',
        'top:-9999px',
        'left:-9999px',
        'visibility:hidden',
        'pointer-events:none',
        'display:inline-block',
        'white-space:nowrap',
        'font-size:100px',
        "font-family:'Bebas Neue',sans-serif",
        'letter-spacing:-0.02em',
        'font-weight:400',
        'text-transform:uppercase',
        'width:auto',
      ].join(';')
      document.body.appendChild(clone)
      const naturalWidth = clone.getBoundingClientRect().width
      document.body.removeChild(clone)

      // clientWidth excludes scrollbar — no letter clipping
      const viewportWidth = document.documentElement.clientWidth * 0.995
      el.style.fontSize = `${(100 * viewportWidth) / naturalWidth}px`
    }

    document.fonts.ready.then(fitTitle)
    window.addEventListener('resize', fitTitle)
    return () => window.removeEventListener('resize', fitTitle)
  }, [])

  return (
    <>
      <div className="mouse-glow" />
      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="#top">
            <span className="brand-dot" aria-hidden="true" />
            {profile.name}
          </a>
          <nav className="hero-mini-nav">
            <a href="#intro">About</a>
            <a href="#projects">Projects</a>
            <a href="#emoji">Emoji</a>
            {designWorks.length > 0 && <a href="#design">Design</a>}
            <a href="#contacts">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="intro" id="intro">
          <div className="container intro-stage">
            <div className="hero-panel">

              <h1 ref={titleRef} className="hero-big-title">HI, I&apos;M MARSEN</h1>

              <div className="hero-bottom-row">
                <div className="hero-about">
                  <p className="hero-role">{profile.role}</p>
                  <p className="hero-copy">{profile.about}</p>
                </div>

                <div className="cta-row">
                  {profile.contacts.map((contact) => (
                    <a
                      key={contact.label}
                      className="button button-primary"
                      href={contact.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {contact.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="hero-3d" aria-hidden="true">
              <img src="/images/3d_models.png" alt="" />
            </div>
          </div>
        </section>

        <section className="projects" id="projects">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Selected Work</p>
              <h2>Projects</h2>
            </div>

            <div className="projects-grid">
              {projects.map((project) => (
                <article className="project-card" key={project.id}>
                  <button
                    className="project-head"
                    type="button"
                    onClick={() => {
                      setOpenProjectIds((current) =>
                        current.includes(project.id)
                          ? current.filter((id) => id !== project.id)
                          : [...current, project.id]
                      )
                    }}
                    aria-expanded={openProjectIds.includes(project.id)}
                  >
                    <span className="project-preview">
                      <img src={project.image} alt={project.name} loading="lazy" />
                    </span>
                    <span className="project-title">{project.name}</span>
                    <span className="project-toggle" aria-hidden="true">
                      {openProjectIds.includes(project.id) ? '-' : '+'}
                    </span>
                  </button>

                  <div className={`project-details ${openProjectIds.includes(project.id) ? 'is-open' : ''}`}>
                    <div className="project-body">
                      <p className="project-description">{project.description}</p>

                      <div className="project-meta">
                        <p>
                          <span>Value</span>
                          {project.value}
                        </p>
                      </div>

                      <ul className="stack-list" aria-label={`Stack ${project.name}`}>
                        {project.stack.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>

                      {project.links?.length > 0 && (
                        <div className="link-row">
                          {project.links.map((link, idx) => (
                            link.href ? (
                              <a key={`${project.id}-link-${idx}`} href={link.href} target="_blank" rel="noreferrer" className="link-button">
                                {link.label}
                              </a>
                            ) : (
                              <span key={`${project.id}-link-${idx}`} className="link-button private">
                                {link.label}
                              </span>
                            )
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="emoji-packs" id="emoji">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Creative Assets</p>
              <h2>Telegram Emoji Packs</h2>
            </div>
            
            <div className="emoji-grid">
              {emojiSets.map((pack) => (
                <a key={pack.id} href={pack.href} target="_blank" rel="noreferrer" className="emoji-card">
                  <div className="emoji-card-glass">
                    <div className="emoji-card-header">
                      {pack.image && (
                        <div className="emoji-image">
                          {pack.image.endsWith('.json') ? (
                            <Player
                              autoplay
                              loop
                              src={pack.image}
                              style={{ height: '100%', width: '100%' }}
                            />
                          ) : (
                            <img src={pack.image} alt={pack.name} loading="lazy" />
                          )}
                        </div>
                      )}
                      <h3 className="emoji-name">{pack.name}</h3>
                    </div>
                    <div className="emoji-stats">
                      {pack.count && (
                        <div className="stat-box">
                          <span className="stat-label">Emojis</span>
                          <span className="stat-value">{pack.count}</span>
                        </div>
                      )}
                      <div className="stat-box">
                        <span className="stat-label">Uses</span>
                        <span className="stat-value">{pack.uses}</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-label">Installs</span>
                        <span className="stat-value">{pack.installs}</span>
                      </div>
                      
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {designWorks.length > 0 && (
          <section className="design-works" id="design">
            <div className="container">
              <div className="section-head">
                <p className="eyebrow">Creative</p>
                <h2>Design & Motion</h2>
              </div>
              
              <div className="design-grid">
                {designWorks.map((work) => (
                  <div key={work.id} className="design-card">
                    {work.type === 'video' ? (
                      <video 
                        src={work.src} 
                        autoPlay 
                        loop 
                        muted 
                        playsInline 
                        className="design-media"
                      />
                    ) : (
                      <img src={work.src} alt={work.title} loading="lazy" className="design-media" />
                    )}
                    <div className="design-overlay">
                      <span className="design-title">{work.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="contact" id="contacts">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Get in touch</p>
              <h2>Contact</h2>
            </div>
            <div className="contact-body">
              <div className="mobile-contact-toggle">
                <button 
                  type="button" 
                  className={mobileContactMode === 'email' ? 'active' : ''} 
                  onClick={() => setMobileContactMode('email')}
                >
                  Email
                </button>
                <button 
                  type="button" 
                  className={mobileContactMode === 'telegram' ? 'active' : ''} 
                  onClick={() => setMobileContactMode('telegram')}
                >
                  Telegram
                </button>
              </div>

              <div className={`contact-text contact-link-email ${isMobile ? 'mobile-mode-' + mobileContactMode : ''}`}>
                <a href={isMobile && mobileContactMode === 'telegram' ? 'https://t.me/syumer' : 'mailto:mail@syumer.com'} data-tooltip="Почта" className="email-part muted">mail@</a>
                <a href={isMobile && mobileContactMode === 'email' ? 'mailto:mail@syumer.com' : 'https://t.me/syumer'} data-tooltip="Telegram" target="_blank" rel="noreferrer" className="email-part highlight-wrap">
                  <span className="highlight">syumer</span>
                </a>
                <a href={isMobile && mobileContactMode === 'telegram' ? 'https://t.me/syumer' : 'mailto:mail@syumer.com'} data-tooltip="Почта" className="email-part muted">.com</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-wrap">
          <p>
            {profile.name} <span>{profile.role}</span>
          </p>
          <div className="footer-links">
            {profile.contacts.map((contact) => (
              <a key={`footer-${contact.label}`} href={contact.href} target="_blank" rel="noreferrer">
                {contact.handle}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
