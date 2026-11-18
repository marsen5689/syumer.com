import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { seo, profile, projects, emojiSets, concepts, pathMilestones, techStack, translations } from './data/siteContent'
import { external } from './lib/external'
import usePrefs from './lib/usePrefs'
import { Arrow, CheckIcon, Checklist, Keycaps, Segmented } from './components/ui'
import { AiDemo, AlertDemo, MusicDemo, PravkaDemo, SlovuDemo, StickerCompact } from './components/demos'
import Detail from './components/Detail'
import './styles.css'

const LottiePlayer = lazy(() => import('./LottiePlayer'))

const demos = {
  'alert-mod': AlertDemo,
  'slovu-bot': SlovuDemo,
  'pravka-robot': PravkaDemo,
  'music-tg': MusicDemo,
  'ai-posts': AiDemo,
  'sticker-owner': StickerCompact,
}

// Every project is a third-width tile in the 12-column grid; "dark" is the always-dark player.
const projectLayout = {
  'alert-mod': 's4',
  'sticker-owner': 's4',
  'slovu-bot': 's4',
  'pravka-robot': 's4',
  'music-tg': 's4 dark',
  'ai-posts': 's4',
}

const keys = [
  ['Q', '{ }'], ['W', '</>'], ['E', 'AI'], ['R', '↵'], ['T', '⌥'],
  ['A', 'Py'], ['S', '⌘'], ['D', '@'], ['F', '✦'], ['G', '⚡'],
  ['Z', '#'], ['X', '→'], ['C', '≡'], ['V', '▶'], ['B', '◐'],
]

const categories = [
  { id: 'bots', ru: 'Боты', en: 'Bots', href: '#projects', items: ['alert-mod', 'sticker-owner', 'slovu-bot', 'pravka-robot'] },
  { id: 'web', ru: 'Web & AI', en: 'Web & AI', href: '#projects', items: ['music-tg', 'ai-posts'] },
  { id: 'emoji', ru: 'Эмодзи', en: 'Emoji', href: '#emoji', items: emojiSets.map(e => e.id) },
]

const stackColors = ['#0a84ff', '#34c759', '#ff9500', '#7c5cff', '#ff3b30', '#32ade6', '#1c1c1e', '#ff6a2b']
const stackAbbr = {
  python: 'Py', aiogram: 'Ag', react: 'Re', typescript: 'TS', telegram: 'Tg', postgresql: 'Pg',
  docker: 'Dk', vite: 'Vi', pyrogram: 'Pr', openai: 'AI', redis: 'Rd', tailwind: 'Tw',
}

function SunMoon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 3a7 7 0 0 0 0 14z" fill="currentColor" />
    </svg>
  )
}

export default function App() {
  const { lang, setLang, theme, setTheme } = usePrefs()
  const [active, setActive] = useState(null)
  const [copied, setCopied] = useState(false)
  const [cat, setCat] = useState('bots')
  const [steps, setSteps] = useState({ idea: true, build: true, ship: false })
  const [dockVisible, setDockVisible] = useState(false)
  const [inView, setInView] = useState([])
  const panelRef = useRef(null)
  const timer = useRef(null)

  const t = translations[lang]
  const ru = lang === 'ru'

  useEffect(() => {
    document.title = seo[lang].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo[lang].description)
  }, [lang])

  useEffect(() => () => clearTimeout(timer.current), [])

  // The floating dock takes over once the hero panel has scrolled out above the viewport.
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const observer = new IntersectionObserver(
      ([entry]) => setDockVisible(!entry.isIntersecting && entry.boundingClientRect.bottom < 90),
      { rootMargin: '-70px 0px 0px 0px' },
    )
    observer.observe(panel)
    return () => observer.disconnect()
  }, [])

  // Scroll-spy: which work tiles currently sit around the middle of the screen.
  useEffect(() => {
    const targets = categories.flatMap(c => c.items).map(id => document.getElementById(id)).filter(Boolean)
    const visible = new Set()
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)))
      setInView([...visible])
    }, { rootMargin: '-35% 0px -55% 0px' })
    targets.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const currentCat = categories.find(c => c.id === cat)
  const menuRows = currentCat.items.map(id => {
    const p = projects.find(x => x.id === id) || emojiSets.find(x => x.id === id)
    return { id, name: p.name, href: `#${id}` }
  })
  const stepItems = [
    { id: 'idea', label: ru ? 'Идея' : 'Idea' },
    { id: 'build', label: ru ? 'Разработка' : 'Build' },
    { id: 'ship', label: ru ? 'Запуск' : 'Ship' },
  ]

  return (
    <>
      <a className="skip-link" href="#main">{ru ? 'К содержимому' : 'Skip to content'}</a>

      <header className="site-header">
        <a className="wordmark" href="#main">marsen<span>/</span>syumer.com</a>
        <div className="header-tools">
          <Segmented small label={ru ? 'Язык' : 'Language'} value={lang} onChange={setLang} options={[{ id: 'ru', label: 'RU' }, { id: 'en', label: 'EN' }]} />
          <button className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={ru ? 'Переключить тему' : 'Toggle theme'}><SunMoon /></button>
          <a className="header-contact" href="#contact">{t.hdr_cta} <Arrow /></a>
        </div>
      </header>

      <nav className={`dock${dockVisible ? ' show' : ''}`} aria-label={ru ? 'Навигация по работам' : 'Work navigation'} inert={!dockVisible}>
        <Segmented small label={ru ? 'Что я делаю' : 'What I build'} value={cat} onChange={setCat} options={categories.map(c => ({ id: c.id, label: c[lang] }))} />
        <div className="dock-links">
          {menuRows.map(r => <a key={r.id} href={r.href} className={inView.includes(r.id) ? 'active' : undefined}>{r.name}</a>)}
        </div>
      </nav>

      <main className="page" id="main">
        {/* ───────── Hero ───────── */}
        <section className="bento" aria-label={ru ? 'Обо мне' : 'About me'}>
          <article className="card hero-card">
            <div className="hero-top">
              <img className="avatar" src={profile.avatar} alt={profile.name} />
              <span className="pill"><i className="status-dot" />{ru ? 'Открыт к проектам' : 'Open to projects'}</span>
            </div>
            <div>
              <h1>{profile.name}<span>.</span></h1>
              <p className="hero-role">Telegram Product Developer</p>
              <p className="hero-description">{ru ? 'Создаю ботов, веб-приложения и автоматизацию. Соединяю полезные идеи с удобными интерфейсами.' : 'I build bots, web apps and automation. Connecting useful ideas with thoughtful interfaces.'}</p>
            </div>
            <div className="hero-actions">
              <a className="button primary" href="#projects">{ru ? 'Мои проекты' : 'Explore my work'} <span aria-hidden="true">↓</span></a>
              <a className="button ghost" href={profile.telegram} {...external}>{profile.telegramHandle} <Arrow /></a>
            </div>
          </article>

          <div className="hero-side">
            <article className="card keys-card"><Keycaps keys={keys} /></article>
            <article className="card panel-card" ref={panelRef}>
              <Segmented label={ru ? 'Что я делаю' : 'What I build'} value={cat} onChange={setCat} options={categories.map(c => ({ id: c.id, label: c[lang] }))} />
              <div className="panel-body">
                <ul className="menu">
                  {menuRows.map((r, i) => <li key={r.id}><a href={r.href} className={i === 0 ? 'first' : undefined}>{r.name}<Arrow /></a></li>)}
                </ul>
                <div className="ctl-card">
                  <div className="eyebrow">{t.work_lab}</div>
                  <Checklist items={stepItems} checked={steps} onToggle={id => setSteps(s => ({ ...s, [id]: !s[id] }))} />
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* ───────── Projects ───────── */}
        <section className="section" id="projects" aria-labelledby="projects-heading">
          <div className="section-heading"><h2 id="projects-heading">{ru ? 'Сделано мной' : 'Selected work'}</h2></div>
          <div className="bento">
            {projects.map(p => {
              const Demo = demos[p.id]
              return (
                <article key={p.id} id={p.id} className={`card project ${projectLayout[p.id]} project-${p.id}`}>
                  <Demo ru={ru} />
                  <button className="project-foot" onClick={() => setActive(p)} aria-haspopup="dialog">
                    <img src={p.icon} alt="" loading="lazy" />
                    <span className="foot-text"><b>{p.name}</b><small>{p[lang].tag}</small></span>
                    <span className="round-arrow"><Arrow /></span>
                  </button>
                </article>
              )
            })}
          </div>
        </section>

        {/* ───────── Emoji ───────── */}
        <section className="section" id="emoji" aria-labelledby="emoji-heading">
          <div className="section-heading"><h2 id="emoji-heading">{ru ? 'Маленькие детали. Больше эмоций.' : 'Small details. More expression.'}</h2></div>
          <div className="emoji-grid">
            {emojiSets.map(p => (
              <a className="card emoji-card" key={p.id} id={p.id} href={p.href} {...external}>
                <div className="demo emoji-preview"><Suspense fallback={<span className="emoji-fallback">✦</span>}><LottiePlayer src={p.image} className="lottie-box" /></Suspense></div>
                <div className="card-foot"><div><h3>{p.name}</h3><span className="chip">{p.count} {t.emoji_count}</span></div><span className="round-arrow"><Arrow /></span></div>
              </a>
            ))}
          </div>
        </section>

        {/* ───────── Path + stack ───────── */}
        <section className="section bento" aria-label={ru ? 'Опыт и инструменты' : 'Experience and tools'}>
          <article className="card path-card s5">
            <div className="eyebrow">{t.path_lab}</div>
            <h2>{ru ? 'Всегда что-то создаю.' : 'Always building something.'}</h2>
            <ol className="timeline">
              {pathMilestones.map(m => (
                <li key={m.year} className={m.isNow ? 'now' : undefined}>
                  <span className="marker">{m.isNow ? <i /> : <CheckIcon />}</span>
                  <div><b>{m[lang]}</b><small>{m.isNow ? (ru ? 'Сейчас' : 'Now') : m.year}</small></div>
                </li>
              ))}
            </ol>
          </article>
          <article className="card stack-card s7">
            <div className="eyebrow">{t.stack_lab}</div>
            <h2>{ru ? 'Инструменты под задачу.' : 'The right tools for the job.'}</h2>
            <p>{t.stack_sub}</p>
            <div className="icon-grid">
              {techStack.map((s, i) => (
                <div className="app-icon" key={s.slug}><i style={{ '--c': stackColors[i % stackColors.length] }}>{stackAbbr[s.slug] || s.name.slice(0, 2)}</i><span>{s.name}</span></div>
              ))}
            </div>
            <a className="text-link" href={profile.github} {...external}>GitHub <Arrow /></a>
          </article>
        </section>

        {/* ───────── Concepts ───────── */}
        <section className="section" aria-labelledby="experiments-heading">
          <div className="section-heading"><h2 id="experiments-heading">{ru ? 'Идеи в движении' : 'Ideas in motion'}</h2></div>
          <div className="concept-grid">
            {concepts.map(c => (
              <button key={c.id} className="card concept-card" onClick={() => setActive(c)} aria-haspopup="dialog">
                <div className="demo concept-preview">
                  {c.type === 'video' ? <video src={c.src} muted playsInline preload="metadata" /> : <img src={c.src} alt="" loading="lazy" />}
                  <span>{c.type === 'video' ? '▶' : '↗'}</span>
                </div>
                <div className="card-foot"><h3>{c.title}</h3><small>{c.date.replace('-', ' / ')}</small></div>
              </button>
            ))}
          </div>
        </section>

        {/* ───────── Contact ───────── */}
        <section className="section bento" id="contact" aria-labelledby="contact-heading">
          <article className="card contact-card s7">
            <div className="eyebrow">{t.contact_lab}</div>
            <h2 id="contact-heading">{ru ? 'Давайте оставаться\nна связи.' : 'Let’s stay\nin touch.'}</h2>
            <p>{t.contact_sub}</p>
            <div className="hero-actions">
              <a className="button light" href={profile.telegram} {...external}>{t.me_cta} <Arrow /></a>
              <button className="button outline" onClick={copyEmail}>{copied ? t.copied : profile.email} <span aria-hidden="true">⧉</span></button>
            </div>
          </article>
          <article className="card links-card s5">
            <div className="eyebrow">{ru ? 'Ещё обо мне' : 'Elsewhere'}</div>
            {[
              { name: 'Telegram', href: profile.telegram, sub: profile.telegramHandle },
              { name: 'GitHub', href: profile.github, sub: 'marsen5689' },
              { name: ru ? 'Блог' : 'Blog', href: profile.blog, sub: '@odny_sekyndy' },
            ].map(l => (
              <a key={l.href} href={l.href} {...external}><div><b>{l.name}</b><span>{l.sub}</span></div><span className="round-arrow"><Arrow /></span></a>
            ))}
          </article>
        </section>
      </main>

      <footer className="site-footer">
        <span>Marsen · Developer & maker</span>
        <a href="#main">{ru ? 'Наверх' : 'Back to top'} ↑</a>
        <span>© {new Date().getFullYear()} syumer.com</span>
      </footer>
      <span className="sr-only" role="status">{copied ? t.copied : ''}</span>
      {active && <Detail item={active} lang={lang} t={t} close={() => setActive(null)} />}
    </>
  )
}
