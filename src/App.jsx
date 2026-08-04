import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { profile, projects, seo, emojiSets, concepts, designWorks } from './data/siteContent'
import LottiePlayer from './LottiePlayer'
import './styles.css'

const MOBILE_QUERY = '(max-width: 860px)'

function subscribeToMobile(callback) {
  const mq = window.matchMedia(MOBILE_QUERY)
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeToMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  )
}

const DATE_FORMAT = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })

/** Renders a concept description, turning the bot handle into a link. */
function ConceptText({ concept }) {
  const { bot, description } = concept
  const parts = bot ? description.split(bot.handle) : [description]

  if (parts.length === 1) return <p className="concept-text">{description}</p>

  return (
    <p className="concept-text">
      {parts[0]}
      <a className="concept-link" href={bot.href} target="_blank" rel="noreferrer">
        {bot.handle}
      </a>
      {parts.slice(1).join(bot.handle)}
    </p>
  )
}

function formatConceptDate(value) {
  // "2026-06" through the Date constructor is parsed as UTC midnight, which
  // lands in the previous month for anyone west of Greenwich. Build the date
  // from its parts so it stays local and the month never shifts.
  const [year, month] = String(value).split('-').map(Number)
  const parsed =
    year && month ? new Date(year, month - 1, 1) : new Date(value)

  if (Number.isNaN(parsed.getTime())) return value
  // Russian long format appends " г." — noise once the label is uppercased.
  return DATE_FORMAT.format(parsed).replace(/\s*г\.\s*$/, '')
}

const NAV_SECTIONS = [
  { id: 'work', label: 'Работы' },
  { id: 'emoji', label: 'Эмодзи' },
  { id: 'concepts', label: 'Концепты' },
  { id: 'contacts', label: 'Контакты' },
]

const VIEW_KEY = 'marsen:work-view'

function readStoredView() {
  try {
    return window.localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'
  } catch {
    return 'grid'
  }
}

function storeView(value) {
  try {
    window.localStorage.setItem(VIEW_KEY, value)
  } catch {
    // Storage can be blocked in private mode; the choice just won't persist.
  }
}

/**
 * Writes the pointer position into every band as band-local CSS custom
 * properties, which each band turns into its own soft light. The hero also
 * gets a parallax offset for the portrait. Nothing here re-renders React.
 */
function usePointerLight(heroRef) {
  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const bands = Array.from(document.querySelectorAll('.band'))
    if (!bands.length) return

    let frame = 0
    let point = null

    const apply = () => {
      frame = 0
      if (!point) return

      for (const band of bands) {
        const rect = band.getBoundingClientRect()
        // Bands far outside the viewport cannot show the light anyway.
        if (rect.bottom < -600 || rect.top > window.innerHeight + 600) continue
        band.style.setProperty('--gx', `${point.x - rect.left}px`)
        band.style.setProperty('--gy', `${point.y - rect.top}px`)
      }

      const hero = heroRef.current
      if (hero) {
        const rect = hero.getBoundingClientRect()
        if (rect.width && rect.height) {
          hero.style.setProperty('--mx', `${((point.x - rect.left) / rect.width - 0.5) * 30}px`)
          hero.style.setProperty('--my', `${((point.y - rect.top) / rect.height - 0.5) * 24}px`)
        }
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }

    const onMove = (event) => {
      point = { x: event.clientX, y: event.clientY }
      schedule()
    }

    // Scrolling moves the bands under a stationary pointer, so the band-local
    // coordinates have to be recomputed from the same viewport position.
    const onScroll = () => {
      if (point) schedule()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [heroRef])
}

/** Marks the section currently under the top third of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState('')

  useEffect(() => {
    const compute = () => {
      const line = window.innerHeight * 0.35
      let current = ''

      for (const section of NAV_SECTIONS) {
        const el = document.getElementById(section.id)
        if (el && el.getBoundingClientRect().top <= line) current = section.id
      }

      // The last section is often too short to ever cross the line.
      const doc = document.documentElement
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = NAV_SECTIONS[NAV_SECTIONS.length - 1].id
      }

      setActive(current)
    }

    const frame = requestAnimationFrame(compute)
    window.addEventListener('scroll', compute, { passive: true })
    window.addEventListener('resize', compute)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', compute)
      window.removeEventListener('resize', compute)
    }
  }, [])

  return active
}

function App() {
  const heroRef = useRef(null)
  const [mobileContactMode, setMobileContactMode] = useState('email')
  const [workView, setWorkView] = useState(readStoredView)
  const [openProjects, setOpenProjects] = useState([])
  const [activeMedia, setActiveMedia] = useState(null)
  const isMobile = useIsMobile()
  const activeSection = useActiveSection()

  usePointerLight(heroRef)

  const changeWorkView = (value) => {
    setWorkView(value)
    storeView(value)
  }

  const toggleProject = (id) => {
    setOpenProjects((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  useEffect(() => {
    document.title = seo.title
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', seo.description)
  }, [])

  return (
    <>
      <header className="topbar">
        <div className="topbar-pill">
          <a className="topbar-brand" href="#top">
            {profile.name}
          </a>
          <nav className="topbar-nav">
            {NAV_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={activeSection === section.id ? 'is-active' : ''}
                aria-current={activeSection === section.id ? 'true' : undefined}
              >
                {section.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="band band-dark hero" ref={heroRef}>
          <div className="shell hero-inner">
            <div className="hero-copy">
              <p className="label">Marsen · {profile.role}</p>
              <h1 className="display">
                <span className="line">Telegram-боты</span>{' '}
                <span className="line">и автоматизация</span>
              </h1>
              <p className="lead lead-dark">{profile.about}</p>

              <div className="pill-row">
                <a className="pill pill-glass" href="#work">
                  Проекты
                </a>
                <a className="pill pill-glass" href="#contacts">
                  Контакты
                </a>
              </div>
            </div>

            <div className="hero-art">
              <img src="/images/3d_models.png" alt="" />
            </div>
          </div>
        </section>

        <section className="band band-light">
          <div className="shell">
            <p className="label label-dim">О себе</p>
            <h2 className="display display-ink">
              Чем я
              <br />
              занимаюсь
            </h2>
            <p className="lead lead-light">
              Пишу ботов в Telegram и веб-приложения на React, делаю анимации. Почти всё — вокруг
              Telegram: боты, мини-приложения, наборы эмодзи. Здесь собрано то, что уже работает.
            </p>
          </div>
        </section>

        <section className="band band-ink" id="work">
          <div className="shell">
            <div className="band-head">
              <div>
                <p className="label">Проекты</p>
                <h2 className="display">
                  Боты, сервисы
                  <br />
                  и приложения
                </h2>
              </div>

              <div className="view-toggle" role="group" aria-label="Вид списка проектов">
                <button
                  type="button"
                  className={workView === 'grid' ? 'is-active' : ''}
                  aria-pressed={workView === 'grid'}
                  onClick={() => changeWorkView('grid')}
                >
                  Сеткой
                </button>
                <button
                  type="button"
                  className={workView === 'list' ? 'is-active' : ''}
                  aria-pressed={workView === 'list'}
                  onClick={() => changeWorkView('list')}
                >
                  Строками
                </button>
              </div>
            </div>
          </div>

          <div className={`shell work-list ${workView === 'grid' ? 'is-grid' : 'is-rows'}`}>
            {projects.map((project) => {
              const isOpen = openProjects.includes(project.id)
              return (
                <article className={`work-card ${isOpen ? 'is-open' : ''}`} key={project.id}>
                  <button
                    className="work-head"
                    type="button"
                    onClick={() => toggleProject(project.id)}
                    aria-expanded={isOpen}
                  >
                    <span className="work-media">
                      {project.image ? (
                        <img src={project.image} alt="" loading="lazy" />
                      ) : (
                        <span className="thumb-mark" aria-hidden="true">
                          {project.name.charAt(0)}
                        </span>
                      )}
                    </span>

                    <span className="work-bar">
                      <span className="work-name">{project.name}</span>
                      <span className="work-toggle" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </span>
                  </button>

                  <div className="work-details">
                    <div className="work-details-inner">
                      <p className="work-lead">{project.description}</p>
                      <p className="work-body">{project.value}</p>

                      <ul className="chips" aria-label={`Стек ${project.name}`}>
                        {project.stack.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>

                      {project.links?.length > 0 && (
                        <div className="pill-row pill-row-tight">
                          {project.links.map((link, idx) =>
                            link.href ? (
                              <a
                                key={`${project.id}-link-${idx}`}
                                className="pill pill-light"
                                href={link.href}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {link.label} ↗
                              </a>
                            ) : (
                              <span key={`${project.id}-link-${idx}`} className="pill pill-muted">
                                {link.label}
                              </span>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section className="band band-light" id="emoji">
          <div className="shell">
            <p className="label label-dim">Эмодзи</p>
            <h2 className="display display-ink">
              Анимированные
              <br />
              наборы эмодзи
            </h2>
          </div>

          <div className="shell pack-row">
            {emojiSets.map((pack) => (
              <a
                key={pack.id}
                className="pack-card"
                href={pack.href}
                target="_blank"
                rel="noreferrer"
              >
                <div className="pack-art">
                  {pack.image?.endsWith('.json') ? (
                    <LottiePlayer src={pack.image} className="pack-anim" />
                  ) : (
                    <img src={pack.image} alt={pack.name} loading="lazy" />
                  )}
                </div>

                <h3 className="heading heading-sm">{pack.name}</h3>

                <dl className="pack-stats">
                  {pack.count && (
                    <div>
                      <dt>Эмодзи</dt>
                      <dd>{pack.count}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Использований</dt>
                    <dd>{pack.uses}</dd>
                  </div>
                  <div>
                    <dt>Установок</dt>
                    <dd>{pack.installs}</dd>
                  </div>
                </dl>

                <span className="pack-cta">Добавить пак ↗</span>
              </a>
            ))}
          </div>
        </section>

        <section className="band band-ink" id="concepts">
          <div className="shell">
            <p className="label">Концепты и анимации</p>
            <h2 className="display">
              Идеи
              <br />
              и прототипы
            </h2>
          </div>

          <div className="shell concept-list">
            {concepts.map((concept) => (
              <article className="concept-card" key={concept.id}>
                <div 
                  className={`concept-art ${concept.src ? 'is-clickable' : 'is-placeholder'}`}
                  onClick={() => concept.src && setActiveMedia(concept)}
                >
                  {concept.src ? (
                    concept.type === 'video' ? (
                      <video
                        src={concept.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img src={concept.src} alt={concept.title} loading="lazy" />
                    )
                  ) : (
                    <span className="media-mark" aria-hidden="true">
                      {concept.title}
                    </span>
                  )}
                </div>

                <div className="concept-meta">
                  <time className="concept-date" dateTime={concept.date}>
                    {formatConceptDate(concept.date)}
                  </time>
                  <h3 className="heading heading-sm">{concept.title}</h3>
                  <ConceptText concept={concept} />
                </div>
              </article>
            ))}
          </div>
        </section>

        {designWorks.length > 0 && (
          <section className="band band-light" id="design">
            <div className="shell">
              <p className="label label-dim">Дизайн и моушн</p>
              <h2 className="display display-ink">Графика и анимация</h2>
            </div>

            <div className="shell concept-list">
              {designWorks.map((work) => (
                <article className="concept-card" key={work.id}>
                  <div className="concept-art is-clickable" onClick={() => setActiveMedia(work)}>
                    {work.type === 'video' ? (
                      <video src={work.src} autoPlay loop muted playsInline />
                    ) : (
                      <img src={work.src} alt={work.title} loading="lazy" />
                    )}
                  </div>
                  <div className="concept-meta">
                    <h3 className="heading heading-sm">{work.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="band band-dark contact" id="contacts">
          <div className="shell">
            <p className="label">Контакты</p>
            <h2 className="display">
              Где меня
              <br />
              найти
            </h2>

            <div className="mobile-contact-toggle">
              <button
                type="button"
                className={mobileContactMode === 'email' ? 'active' : ''}
                onClick={() => setMobileContactMode('email')}
              >
                Почта
              </button>
              <button
                type="button"
                className={mobileContactMode === 'telegram' ? 'active' : ''}
                onClick={() => setMobileContactMode('telegram')}
              >
                Telegram
              </button>
            </div>

            <div className={`contact-email ${isMobile ? 'mobile-mode-' + mobileContactMode : ''}`}>
              <a
                href={
                  isMobile && mobileContactMode === 'telegram'
                    ? 'https://t.me/syumer'
                    : 'mailto:mail@syumer.com'
                }
                data-tooltip="Почта"
                className="email-part muted"
              >
                mail@
              </a>
              <a
                href={
                  isMobile && mobileContactMode === 'email'
                    ? 'mailto:mail@syumer.com'
                    : 'https://t.me/syumer'
                }
                data-tooltip="Telegram"
                target="_blank"
                rel="noreferrer"
                className="email-part highlight-wrap"
              >
                <span className="highlight">syumer</span>
              </a>
              <a
                href={
                  isMobile && mobileContactMode === 'telegram'
                    ? 'https://t.me/syumer'
                    : 'mailto:mail@syumer.com'
                }
                data-tooltip="Почта"
                className="email-part muted"
              >
                .com
              </a>
            </div>

            <div className="pill-row">
              {profile.contacts.map((contact) => (
                <a
                  key={`contact-${contact.label}`}
                  className={`pill ${contact.label === 'Telegram' ? 'pill-light' : 'pill-glass'}`}
                  href={contact.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {contact.label} · {contact.handle} ↗
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-row">
          <span>
            {profile.name} — {profile.role}
          </span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>

      {activeMedia && (
        <div className="lightbox" onClick={() => setActiveMedia(null)}>
          <button className="lightbox-close" onClick={() => setActiveMedia(null)} aria-label="Закрыть">
            ✕
          </button>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            {activeMedia.type === 'video' ? (
              <video src={activeMedia.src} autoPlay loop playsInline controls />
            ) : (
              <img src={activeMedia.src} alt={activeMedia.title} />
            )}
            {activeMedia.title && (
              <div className="lightbox-caption">
                <h3 className="heading heading-sm">{activeMedia.title}</h3>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default App
