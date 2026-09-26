import { useState, useEffect, useRef } from 'react'
import {
  seo,
  profile,
  projects,
  emojiSets,
  concepts,
  pathMilestones,
  techStack,
  translations,
} from './data/siteContent'
import LottiePlayer from './LottiePlayer'
import './styles.css'

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const stored = localStorage.getItem('marsen_lang')
      if (stored === 'ru' || stored === 'en') return stored
      return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'ru'
    } catch {
      return 'ru'
    }
  })

  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem('marsen_theme')
      if (stored === 'dark' || stored === 'light') return stored
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    } catch {
      return 'dark'
    }
  })

  const [showHdr, setShowHdr] = useState(false)
  const [activeProject, setActiveProject] = useState(null)
  const [activeMedia, setActiveMedia] = useState(null)
  const [copyState, setCopyState] = useState(null)
  const heroRef = useRef(null)

  const t = translations[lang]

  // Persist language
  const changeLang = (newLang) => {
    setLang(newLang)
    try {
      localStorage.setItem('marsen_lang', newLang)
    } catch {
      // LocalStorage might be restricted in private browsing mode
    }
  }

  // Toggle theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    try {
      localStorage.setItem('marsen_theme', nextTheme)
    } catch {
      // LocalStorage might be restricted in private browsing mode
    }
  }

  // Apply theme & lang attributes to documentElement
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = theme
    document.title = seo[lang]?.title || seo.ru.title
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', seo[lang]?.description || seo.ru.description)
  }, [lang, theme])

  // Floating glass header scroll observer
  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowHdr(!entry.isIntersecting)
      },
      { rootMargin: '-60px 0px 0px 0px', threshold: 0 }
    )

    observer.observe(heroEl)
    return () => observer.disconnect()
  }, [])

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveProject(null)
        setActiveMedia(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Lock body scroll when modal is active
  useEffect(() => {
    if (activeProject || activeMedia) {
      document.body.classList.add('sheet-open')
    } else {
      document.body.classList.remove('sheet-open')
    }
  }, [activeProject, activeMedia])

  // Copy helper
  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyState(id)
      setTimeout(() => setCopyState((cur) => (cur === id ? null : cur)), 2200)
    } catch {
      if (id === 'email') {
        window.location.href = `mailto:${text}`
      }
    }
  }

  // AI search deep links
  const aiEncodedPrompt = encodeURIComponent(t.ai_prompt)
  const chatgptUrl = `https://chatgpt.com/?q=${aiEncodedPrompt}`
  const claudeUrl = `https://claude.ai/new?q=${aiEncodedPrompt}`
  const perplexityUrl = `https://www.perplexity.ai/search?q=${aiEncodedPrompt}`

  return (
    <>
      {/* Floating Glass Header */}
      <header className={`hdr ${showHdr ? 'show' : ''}`} aria-hidden={!showHdr}>
        <div className="who">
          <img src={profile.avatar} alt={profile.name} />
          <span>{profile.name}</span>
        </div>
        <a className="cta" href={profile.telegram} target="_blank" rel="noopener noreferrer">
          {t.hdr_cta} <i className="ic ic-go" aria-hidden="true" />
        </a>
      </header>

      <main className="page intro">
        {/* GROUP 1: Identity & Hero Bento */}
        <section className="grp">
          <div className="bento">
            {/* 1. Me / Hero Card */}
            <article className="card me w2 h2" id="me" ref={heroRef}>
              <div className="hd">
                <div className="av-wrap">
                  <img src={profile.avatar} alt={profile.name} />
                </div>
                <div className="tools">
                  <div className="seg" role="group" aria-label="Language">
                    <button
                      type="button"
                      aria-pressed={lang === 'ru'}
                      onClick={() => changeLang('ru')}
                    >
                      RU
                    </button>
                    <button
                      type="button"
                      aria-pressed={lang === 'en'}
                      onClick={() => changeLang('en')}
                    >
                      EN
                    </button>
                  </div>
                  <button
                    className="theme-btn"
                    onClick={toggleTheme}
                    aria-label="Toggle color theme"
                  >
                    <i className="ic ic-theme" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div>
                <h1 className="display">{profile.name}</h1>
                <p className="role">
                  <b>{t.me_role}.</b> {t.me_bio}
                </p>
              </div>

              <div className="btns">
                <a
                  className="btn primary"
                  href={profile.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.me_cta}
                </a>
                <button
                  type="button"
                  className={`btn copy ${copyState === 'email' ? 'done' : ''}`}
                  onClick={() => handleCopy(profile.email, 'email')}
                >
                  <span>{profile.email}</span>
                  <span className="ok">
                    {t.copied} <i className="ic ic-check" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </article>

            {/* 2. Now / Specialization Card */}
            <article className="card now-card w2">
              <div className="hd">
                <div className="id">
                  <div>
                    <div className="lab">{t.now_tag}</div>
                    <div className="t">{t.now_title}</div>
                  </div>
                </div>
              </div>
              <div className="s">{t.now_sub}</div>
              <div className="prev">
                <span className="dot" />
                <span>{t.now_prev}</span>
              </div>
            </article>

            {/* 3. Ask AI Card */}
            <article className="card ai w2">
              <div className="hd">
                <div className="lab">{t.ai_lab}</div>
              </div>

              <button
                type="button"
                className="pcopy"
                onClick={() => handleCopy(t.ai_prompt, 'prompt')}
                title={t.ai_copy}
              >
                <span className="prompt">“{t.ai_prompt}”</span>
                <span className="hint">
                  {copyState === 'prompt' ? (
                    <>
                      {t.ai_copied} <i className="ic ic-check" aria-hidden="true" />
                    </>
                  ) : (
                    t.ai_copy
                  )}
                </span>
              </button>

              <div className="btns">
                <a className="btn" href={chatgptUrl} target="_blank" rel="noopener noreferrer">
                  ChatGPT <i className="ic ic-ext" aria-hidden="true" />
                </a>
                <a className="btn" href={claudeUrl} target="_blank" rel="noopener noreferrer">
                  Claude <i className="ic ic-ext" aria-hidden="true" />
                </a>
                <a className="btn" href={perplexityUrl} target="_blank" rel="noopener noreferrer">
                  Perplexity <i className="ic ic-ext" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </section>

        {/* GROUP 2: Featured Projects */}
        <section className="grp">
          <div className="grp-title">{t.projects_lab}</div>
          <div className="bento">
            {projects.map((proj) => {
              const info = proj[lang] || proj.ru
              return (
                <button
                  key={proj.id}
                  type="button"
                  className="card tap project-card w2"
                  onClick={() => setActiveProject(proj)}
                  aria-haspopup="dialog"
                >
                  <div className="hd">
                    <div className="id">
                      <img className="ico" src={proj.icon} alt={proj.name} />
                      <div>
                        <div className="t">{proj.name}</div>
                        <div className="s">{info.tag}</div>
                      </div>
                    </div>
                    <span className="more" aria-hidden="true">
                      <i className="ic ic-expand" />
                    </span>
                  </div>

                  <div className="banner-preview">
                    <img src={proj.image} alt={proj.name} loading="lazy" />
                  </div>

                  <div className="stats-row">
                    {info.kpis.map((kpi, idx) => (
                      <div className="item" key={idx}>
                        <b>{kpi.num}</b>
                        <span>{kpi.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="chips">
                    {proj.stack.slice(0, 4).map((tech) => (
                      <span className="chip" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* GROUP 3: Animated Emoji Packs */}
        <section className="grp">
          <div className="grp-title">{t.emoji_lab}</div>
          <div className="bento">
            {emojiSets.map((pack) => (
              <article key={pack.id} className="card emoji-card">
                <div className="hd">
                  <div className="id">
                    <div className="t">{pack.name}</div>
                  </div>
                  <a
                    className="btn"
                    href={pack.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={t.emoji_add}
                  >
                    <i className="ic ic-ext" aria-hidden="true" />
                  </a>
                </div>

                <div className="emoji-art">
                  <LottiePlayer src={pack.image} className="lottie-box" />
                </div>

                <div className="metrics">
                  <div>
                    <b>{pack.uses}</b>
                    <span>{t.emoji_uses}</span>
                  </div>
                  <div>
                    <b>{pack.installs}</b>
                    <span>{t.emoji_installs}</span>
                  </div>
                </div>

                <div style={{ marginTop: '12px' }}>
                  <a
                    className="btn primary"
                    style={{ width: '100%' }}
                    href={pack.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.emoji_add}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* GROUP 4: Mechanics, Stack & Path */}
        <section className="grp">
          <div className="bento">
            {/* How I Work / Hub Card */}
            <article className="card work-hub w2">
              <div className="txt">
                <div>
                  <div className="lab">{t.work_lab}</div>
                  <div className="t" style={{ marginTop: '6px' }}>
                    {t.work_title}
                  </div>
                </div>
                <div className="s">{t.work_sub}</div>
              </div>

              <div className="hub-visual" aria-hidden="true">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line x1="50" y1="50" x2="16" y2="24" />
                  <line x1="50" y1="50" x2="84" y2="24" />
                  <line x1="50" y1="50" x2="16" y2="76" />
                  <line x1="50" y1="50" x2="84" y2="76" />
                </svg>

                {/* Satellite Nodes */}
                <div className="node" style={{ '--x': 16, '--y': 24 }}>
                  TG
                </div>
                <div className="dot" style={{ '--x': 16, '--y': 24, '--delay': '0s' }} />

                <div className="node" style={{ '--x': 84, '--y': 24 }}>
                  Py
                </div>
                <div className="dot" style={{ '--x': 84, '--y': 24, '--delay': '0.7s' }} />

                <div className="node" style={{ '--x': 16, '--y': 76 }}>
                  UI
                </div>
                <div className="dot" style={{ '--x': 16, '--y': 76, '--delay': '1.4s' }} />

                <div className="node" style={{ '--x': 84, '--y': 76 }}>
                  AI
                </div>
                <div className="dot" style={{ '--x': 84, '--y': 76, '--delay': '2.1s' }} />

                {/* Center Node */}
                <div className="node center" style={{ '--x': 50, '--y': 50 }}>
                  <img src={profile.avatar} alt="Marsen" />
                </div>
              </div>
            </article>

            {/* Path / Timeline Card */}
            <article className="card path h2">
              <div className="hd">
                <div className="lab">{t.path_lab}</div>
              </div>
              <ol>
                {pathMilestones.map((item, idx) => (
                  <li key={idx} className={item.isNow ? 'now' : ''}>
                    <span>{item.year}</span>
                    <b>{item[lang]}</b>
                  </li>
                ))}
              </ol>
            </article>

            {/* Tech Stack Chaos Card */}
            <article className="card stack-card w2">
              <div className="txt">
                <div>
                  <div className="lab">{t.stack_lab}</div>
                  <div className="t" style={{ marginTop: '6px' }}>
                    {t.stack_title}
                  </div>
                </div>
                <div className="s">{t.stack_sub}</div>
              </div>

              <div className="chaos" aria-hidden="true">
                {techStack.map((tech) => (
                  <span
                    key={tech.slug}
                    className="tool-tag"
                    style={{
                      '--x': tech.x,
                      '--y': tech.y,
                      '--gx': tech.gx,
                      '--gy': tech.gy,
                      '--r': tech.r,
                      '--s': tech.s,
                      '--o': tech.o,
                    }}
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* GROUP 5: Concepts & Prototypes */}
        <section className="grp">
          <div className="grp-title">{t.concepts_lab}</div>
          <div className="bento">
            {concepts.map((concept) => {
              const info = concept[lang] || concept.ru
              return (
                <article key={concept.id} className="card concept-card w2">
                  <div className="hd">
                    <div className="id">
                      <div>
                        <div className="t">{concept.title}</div>
                        <div className="s">{concept.date}</div>
                      </div>
                    </div>
                    {concept.bot && (
                      <a
                        className="btn"
                        href={concept.bot.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {concept.bot.handle} <i className="ic ic-ext" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <div className="media-box" onClick={() => setActiveMedia(concept)}>
                    {concept.type === 'video' ? (
                      <video src={concept.src} autoPlay loop muted playsInline preload="metadata" />
                    ) : (
                      <img src={concept.src} alt={concept.title} loading="lazy" />
                    )}
                    <span className="play-tag">{concept.type === 'video' ? '▶ Video' : '⤢ Zoom'}</span>
                  </div>

                  <div className="s">{info.description}</div>
                </article>
              )
            })}
          </div>
        </section>

        {/* GROUP 6: Open for & Contacts */}
        <section className="grp">
          <div className="bento">
            {/* Open For Card */}
            <article className="card open-card w2">
              <div className="hd">
                <div className="lab">{t.open_lab}</div>
              </div>
              <div>
                <div className="t">{t.open_title}</div>
                <div className="s" style={{ marginTop: '6px' }}>
                  {t.open_sub}
                </div>
              </div>
              <div style={{ marginTop: '14px' }}>
                <a
                  className="btn primary"
                  href={profile.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.open_cta} <i className="ic ic-go" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* Talk / Contacts Card */}
            <article className="card talk-card w2" id="contacts">
              <div className="hd">
                <div>
                  <div className="lab">{t.contact_lab}</div>
                  <div className="t" style={{ marginTop: '4px' }}>
                    {t.contact_title}
                  </div>
                </div>
              </div>
              <div className="s">{t.contact_sub}</div>

              <div className="btns">
                <button
                  type="button"
                  className={`btn copy ${copyState === 'contact-email' ? 'done' : ''}`}
                  onClick={() => handleCopy(profile.email, 'contact-email')}
                >
                  <span>{profile.email}</span>
                  <span className="ok">
                    {t.copied} <i className="ic ic-check" aria-hidden="true" />
                  </span>
                </button>
                <a
                  className="btn primary"
                  href={profile.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Telegram <i className="ic ic-ext" aria-hidden="true" />
                </a>
                <a className="btn" href={profile.blog} target="_blank" rel="noopener noreferrer">
                  {profile.blogHandle} <i className="ic ic-ext" aria-hidden="true" />
                </a>
                <a className="btn" href={profile.github} target="_blank" rel="noopener noreferrer">
                  GitHub <i className="ic ic-ext" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="foot">
        <div>
          <span>
            {profile.name} ({profile.fullName}) · {t.me_role}
          </span>
        </div>
        <div>
          <span>© {new Date().getFullYear()} syumer.com</span>
        </div>
      </footer>

      {/* Bottom Sheet / Modal Dialog for Projects */}
      <div
        className={`scrim ${activeProject ? 'on' : ''}`}
        onClick={() => setActiveProject(null)}
      />
      <div
        className={`sheet ${activeProject ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
      >
        {activeProject && (
          <>
            <button
              className="x"
              onClick={() => setActiveProject(null)}
              aria-label={t.sheet_close}
            >
              <i className="ic ic-close" aria-hidden="true" />
            </button>

            <div className="body">
              <header className="sh-hero" style={{ background: activeProject.gradient }}>
                <img
                  className="hero-ico"
                  src={activeProject.icon}
                  alt={activeProject.name}
                />
                <div>
                  <h2 id="sheet-title">{activeProject.name}</h2>
                  <p className="sub">
                    {(activeProject[lang] || activeProject.ru).sub}
                  </p>
                </div>
              </header>

              <div className="sh-content">
                <p>{(activeProject[lang] || activeProject.ru).desc}</p>

                <div className="sec-heading">{t.sheet_kpis}</div>
                <div className="kpis">
                  {(activeProject[lang] || activeProject.ru).kpis.map((kpi, idx) => (
                    <div className="kpi" key={idx}>
                      <b>{kpi.num}</b>
                      <span>{kpi.label}</span>
                    </div>
                  ))}
                </div>

                <div className="sec-heading">{t.sheet_features}</div>
                <ul className="feature-list">
                  {(activeProject[lang] || activeProject.ru).features.map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>

                <div className="sec-heading">{t.sheet_stack}</div>
                <div className="chips">
                  {activeProject.stack.map((item) => (
                    <span className="chip" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {activeProject.links?.length > 0 && (
                <div className="sh-actions">
                  {activeProject.links.map((link, idx) =>
                    link.href ? (
                      <a
                        key={idx}
                        className={`btn ${link.primary ? 'primary' : ''}`}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label} <i className="ic ic-ext" aria-hidden="true" />
                      </a>
                    ) : (
                      <span key={idx} className="btn">
                        {link.label}
                      </span>
                    )
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Lightbox for Concepts & Media */}
      {activeMedia && (
        <div className="lightbox" onClick={() => setActiveMedia(null)}>
          <button
            className="lightbox-close"
            onClick={() => setActiveMedia(null)}
            aria-label="Закрыть"
          >
            ✕
          </button>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            {activeMedia.type === 'video' ? (
              <video src={activeMedia.src} autoPlay loop playsInline controls />
            ) : (
              <img src={activeMedia.src} alt={activeMedia.title} />
            )}
            <div className="lightbox-caption">
              <div className="t">{activeMedia.title}</div>
              <div className="s" style={{ color: '#aaa', marginTop: '4px' }}>
                {(activeMedia[lang] || activeMedia.ru).description}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
