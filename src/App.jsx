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

function formatConceptDate(value) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  // Russian long format appends " г." — noise once the label is uppercased.
  return DATE_FORMAT.format(parsed).replace(/\s*г\.\s*$/, '')
}

/**
 * Drives the hero: a soft light that trails the cursor and a small parallax
 * offset on the portrait. Both are written as CSS custom properties on the
 * section, so React never re-renders while the pointer moves.
 */
function useHeroPointer() {
  const heroRef = useRef(null)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    if (window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let point = null

    const apply = () => {
      frame = 0
      if (!point) return
      const rect = hero.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const x = point.x - rect.left
      const y = point.y - rect.top
      hero.style.setProperty('--gx', `${x}px`)
      hero.style.setProperty('--gy', `${y}px`)
      hero.style.setProperty('--mx', `${(x / rect.width - 0.5) * 30}px`)
      hero.style.setProperty('--my', `${(y / rect.height - 0.5) * 24}px`)
    }

    const onMove = (event) => {
      point = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return heroRef
}

function App() {
  const heroRef = useHeroPointer()
  const [mobileContactMode, setMobileContactMode] = useState('email')
  const isMobile = useIsMobile()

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
            <a href="#work">Работы</a>
            <a href="#emoji">Эмодзи</a>
            <a href="#concepts">Концепты</a>
            <a href="#contacts">Контакты</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="band band-dark hero" ref={heroRef}>
          <div className="hero-glow" aria-hidden="true" />

          <div className="shell hero-inner">
            <div className="hero-copy">
              <p className="label">Marsen · {profile.role}</p>
              <h1 className="display">
                Telegram-боты
                <br />
                и автоматизация.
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
              занимаюсь.
            </h2>
            <p className="lead lead-light">
              Пишу ботов на Python и веб-приложения на React, делаю анимации. Почти всё — вокруг
              Telegram: боты, мини-приложения, наборы эмодзи. Здесь собрано то, что уже работает.
            </p>
          </div>
        </section>

        <section className="band band-ink" id="work">
          <div className="shell">
            <p className="label">Проекты</p>
            <h2 className="display">
              Что уже
              <br />
              работает.
            </h2>
          </div>

          <div className="shell work-list">
            {projects.map((project, index) => (
              <article className="work-card" key={project.id}>
                <div className="work-media">
                  {project.image ? (
                    <img src={project.image} alt={project.name} loading="lazy" />
                  ) : (
                    <span className="media-mark" aria-hidden="true">
                      {project.name}
                    </span>
                  )}
                </div>

                <div className="work-copy">
                  <p className="label label-num">{String(index + 1).padStart(2, '0')}</p>
                  <h3 className="heading">{project.name}</h3>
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
              </article>
            ))}
          </div>
        </section>

        <section className="band band-light" id="emoji">
          <div className="shell">
            <p className="label label-dim">Эмодзи</p>
            <h2 className="display display-ink">
              Наборы эмодзи
              <br />
              для Telegram.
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
              Личные
              <br />
              эксперименты.
            </h2>
          </div>

          <div className="shell concept-list">
            {concepts.map((concept) => (
              <article className="concept-card" key={concept.id}>
                <div className="concept-art">
                  {concept.src ? (
                    concept.type === 'video' ? (
                      <video src={concept.src} autoPlay loop muted playsInline />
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
                  <p className="concept-text">{concept.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {designWorks.length > 0 && (
          <section className="band band-light" id="design">
            <div className="shell">
              <p className="label label-dim">Дизайн и моушн</p>
              <h2 className="display display-ink">Графика и анимация.</h2>
            </div>

            <div className="shell concept-list">
              {designWorks.map((work) => (
                <article className="concept-card" key={work.id}>
                  <div className="concept-art">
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
              найти.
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
    </>
  )
}

export default App
