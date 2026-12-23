import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { profile, projects, translations } from '../data/siteContent'
import { external } from '../lib/external'
import { BotIcon, CodeIcon, GitHubIcon, MailIcon, MotionIcon, PenIcon, ReplayIcon, TelegramIcon, ThemeIcon } from '../components/icons'
import Loader from './Loader'
import { Bubble, ClockPopover, EmojiPopover, MusicPopover, PathPopover, SocialsPopover } from './Popovers'

// The intro plays on every page load, but not when coming back from the projects view.
let introPending = location.hash !== '#projects'

// Loading man, then the scene: how long he walks, and how long he takes to shrink away.
const WALK = 1050
const SHRINK = 600
const wait = ms => new Promise(r => setTimeout(r, Math.max(0, ms)))

// Where each popover prefers to sit relative to its sign.
const sides = { socials: 'bottom', clock: 'top', emoji: 'left', music: 'left', face: 'left' }

// Each cursor points the way it flies in.
const BOX_CURSORS = { light: '0deg', face: '8deg', socials: '72deg' }

const link = id => projects.find(p => p.id === id).links[0].href

const copy = {
  ru: {
    hello: 'Я Marsen. Делаю продукты для Telegram.',
    work: ['Работаю с ', 'ботами', ', ', 'вебом', ' и ', 'моушном', '.'],
    about: 'Обо мне',
    stack: [['Боты', 'Python · aiogram · Pyrogram · Telegram API'], ['Веб', 'React · TypeScript · Vite · Tailwind CSS'], ['Сервер', 'PostgreSQL · Redis · Docker · OpenAI / Claude']],
    signs: { socials: 'Контакты', work: 'ИДУТ РАБОТЫ' },
    hot: { face: 'Мой путь', socials: 'Контакты', work: 'Смотреть проекты', clock: 'Время', emoji: 'Эмодзи-паки', music: 'Music Tg' },
  },
  en: {
    hello: 'I’m Marsen. I build Telegram products.',
    work: ['I work in ', 'bots', ', ', 'web', ' and ', 'motion', '.'],
    about: 'About',
    stack: [['Bots', 'Python · aiogram · Pyrogram · Telegram API'], ['Web', 'React · TypeScript · Vite · Tailwind CSS'], ['Backend', 'PostgreSQL · Redis · Docker · OpenAI / Claude']],
    signs: { socials: 'Socials', work: 'WORK AHEAD' },
    hot: { face: 'My path', socials: 'Contacts', work: 'Explore work', clock: 'Time', emoji: 'Emoji packs', music: 'Music Tg' },
  },
}

function About({ ru }) {
  const names = <><a href={link('alert-mod')} {...external}>Alert Mod</a>, <a href={link('slovu-bot')} {...external}>Slovu Bot</a>, <a href={link('pravka-robot')} {...external}>Pravka Robot</a>{ru ? ' и ' : ' and '}<a href={link('music-tg')} {...external}>Music Tg</a></>
  return ru ? (
    <>
      <p>Создаю Telegram-боты, веб-приложения и системы автоматизации для каналов, бизнеса и миллионов пользователей. В разработке 4+ года, из них 3+ с Telegram.</p>
      <p>Мои продукты: {names}. Ещё рисую анимированные эмодзи-паки.</p>
      <p>Открыт к проектам: боты, Mini Apps, Business API, платежи и AI-ассистенты.</p>
    </>
  ) : (
    <>
      <p>I build Telegram bots, web apps and automation for channels, businesses and millions of users. 4+ years in development, 3+ of them in Telegram.</p>
      <p>My products: {names}. I also draw animated emoji packs.</p>
      <p>Open to projects: bots, Mini Apps, Business API, payments and AI assistants.</p>
    </>
  )
}

export default function Home({ lang, setLang, theme, setTheme, reduced, onWork }) {
  const ru = lang === 'ru'
  const c = copy[lang]
  const t = translations[lang]
  const [run, setRun] = useState(() => ({ n: 0, intro: !reduced && introPending }))
  const [phase, setPhase] = useState('load')
  const [flat, setFlat] = useState(false) // no WebGL: signs become plain buttons
  const [open, setOpen] = useState(null)
  const holder = useRef(null)
  const stage = useRef(null)
  const engine = useRef(null)
  const hot = useRef({})
  const marks = useRef({ light: {}, face: {}, socials: {} })
  const bubble = useRef(null)
  const openId = useRef(null)
  const closing = useRef(0)
  const signs = useRef(c.signs)

  useEffect(() => {
    openId.current = open
    engine.current?.hover(open)
  }, [open])
  useEffect(() => {
    signs.current = c.signs
    engine.current?.setTexts(c.signs)
  }, [c])

  /* ── Scene ── */
  useEffect(() => {
    let dead = false
    const started = performance.now()

    function onFrame(rects, reveal) {
      for (const [id, r] of Object.entries(rects)) {
        const el = hot.current[id]
        if (el) el.style.cssText = `width:${r.w}px;height:${r.h}px;transform:translate(${r.x}px,${r.y}px)`
      }
      for (const [id, { box, cursor }] of Object.entries(marks.current)) {
        const b = reveal[id]
        if (!box || !cursor) continue
        box.style.cssText = b?.show ? `opacity:${b.alpha};width:${b.w}px;height:${b.h}px;transform:translate(${b.x}px,${b.y}px)` : 'display:none'
        cursor.style.cssText = b && b.cursor.alpha > 0 ? `opacity:${b.cursor.alpha};transform:translate(${b.cursor.x}px,${b.cursor.y}px) scale(${b.cursor.scale})` : 'display:none'
        if (!b) continue
        cursor.classList.toggle('cross', b.cursor.cross)
        box.firstChild.textContent = `${Math.round(b.w)} × ${Math.round(b.h)}`
      }
      if (bubble.current && openId.current && rects[openId.current]) place(bubble.current, rects[openId.current], sides[openId.current], stage.current)
    }

    import('../scene/signpost').then(async ({ createSignpost }) => {
      if (dead) return
      const scene = createSignpost({
        holder: holder.current, texts: signs.current, intro: run.intro, reduced, onFrame, onPhase: setPhase,
        paper: getComputedStyle(document.body).backgroundColor,
      })
      engine.current = scene
      scene.hover(openId.current)
      await scene.ready
      if (run.intro) {
        // Building the scene freezes the page for a moment; let him walk a little after that too.
        await wait(Math.max(WALK - (performance.now() - started), 700))
        if (dead) return
        setPhase('shrink')
        await wait(SHRINK)
      }
      if (dead) return
      introPending = false
      scene.play()
    }).catch(error => {
      console.warn('WebGL is unavailable, showing plain buttons.', error)
      if (!dead) { setFlat(true); setPhase('done') }
    })
    return () => {
      dead = true
      engine.current?.dispose()
      engine.current = null
    }
  }, [run, reduced])

  useEffect(() => {
    const move = e => {
      const r = holder.current.getBoundingClientRect()
      engine.current?.look(e.clientX - r.left, e.clientY - r.top)
    }
    const outside = e => { if (!e.target.closest('.hotspot, .bubble-pop')) setOpen(null) }
    const key = e => {
      if (e.key === 'Escape') setOpen(null)
      engine.current?.skip()
    }
    const skip = () => engine.current?.skip()
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', outside)
    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', key)
      clearTimeout(closing.current)
    }
  }, [])

  /* ── Signs ── */
  const enter = id => { clearTimeout(closing.current); setOpen(id) }
  const leave = e => {
    if (e.pointerType === 'touch') return
    clearTimeout(closing.current)
    closing.current = setTimeout(() => setOpen(null), 180)
  }
  const setBubble = useCallback(el => { bubble.current = el }, [])

  function press(id) {
    if (id === 'face') engine.current?.dizzy()
    if (id === 'work') {
      if (reduced || !engine.current) return onWork()
      engine.current.launch()
      stage.current.closest('.home').dataset.leaving = ''
      setTimeout(onWork, 380)
    } else setOpen(id)
  }
  function replay() {
    setOpen(null)
    setPhase('load')
    scrollTo({ top: 0 })
    setRun(r => ({ n: r.n + 1, intro: true }))
  }

  const content = {
    socials: () => <SocialsPopover ru={ru} reduced={reduced} />,
    clock: () => <ClockPopover ru={ru} lang={lang} />,
    emoji: () => <EmojiPopover t={t} />,
    music: () => <MusicPopover ru={ru} lang={lang} />,
    face: () => <PathPopover ru={ru} lang={lang} />,
  }[open]
  const icons = [BotIcon, CodeIcon, MotionIcon]

  return (
    <main className={`home${flat ? ' flat' : ''}`} id="main" data-phase={phase}>
      <div className="checker" aria-hidden="true" />

      <section className="home-text">
        <h1 className="lines">
          <span><span>{c.hello}</span></span>
          <span className="dim"><span>
            {c.work.map((part, i) => {
              if (i % 2 === 0) return part
              const Icon = icons[(i - 1) / 2]
              return <span className="word" key={part} style={{ '--i': (i - 1) / 2 }}><span className="word-icon"><Icon size="0.82em" /></span>{part}</span>
            })}
          </span></span>
        </h1>

        <div className="home-info">
          <div className="about rise">
            <h2>{c.about}</h2>
            <About ru={ru} />
          </div>
          <div className="stack rise">
            <h2>{t.stack_lab}</h2>
            <dl>{c.stack.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          <div className="tray rise">
            <a href={profile.telegram} aria-label="Telegram" {...external}><TelegramIcon /></a>
            <a href={profile.blog} aria-label={ru ? 'Блог в Telegram' : 'Blog on Telegram'} {...external}><PenIcon /></a>
            <a href={profile.github} aria-label="GitHub" {...external}><GitHubIcon /></a>
            <a href={`mailto:${profile.email}`} aria-label="Email"><MailIcon /></a>
            <i />
            {!reduced && !flat && <button type="button" onClick={replay} aria-label={ru ? 'Повторить заставку' : 'Replay the intro'} title={ru ? 'Повторить заставку' : 'Replay the intro'}><ReplayIcon /></button>}
            <button type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={ru ? 'Переключить тему' : 'Toggle theme'}><ThemeIcon /></button>
            <button type="button" className="lang" onClick={() => setLang(ru ? 'en' : 'ru')} aria-label={ru ? 'Switch to English' : 'Переключить на русский'}>{ru ? 'EN' : 'RU'}</button>
          </div>
        </div>
      </section>

      <div className="stage" ref={stage}>
        <div className="stage-gl" ref={holder} />
        <div className="hotspots" role="group" aria-label={ru ? 'Навигация' : 'Navigation'}>
          {['face', 'socials', 'work', 'clock', 'emoji', 'music'].map(id => (
            <button
              key={id} type="button" className="hotspot" ref={el => { hot.current[id] = el }}
              onPointerEnter={() => enter(id)} onPointerLeave={leave}
              onFocus={e => e.target.matches(':focus-visible') && enter(id)}
              onClick={() => press(id)}
              aria-label={c.hot[id]} aria-expanded={id === 'work' ? undefined : open === id}
              data-tip={id === 'work' ? c.hot.work : undefined}
            >{flat && c.hot[id]}</button>
          ))}
        </div>

        {content && (
          <Bubble key={open} id={open} refCallback={setBubble} onPointerEnter={() => enter(open)} onPointerLeave={leave} role="group" aria-label={c.hot[open]}>
            {content()}
          </Bubble>
        )}

        {run.intro && phase !== 'done' && (
          <div className="figma" aria-hidden="true">
            {Object.keys(BOX_CURSORS).map(id => (
              <Fragment key={id}>
                <div className="sel-box" style={{ display: 'none' }} ref={el => { marks.current[id].box = el }}><span /><i /><i /><i /><i /></div>
                <div className="ghost" style={{ display: 'none' }} ref={el => { marks.current[id].cursor = el }}>
                  <svg viewBox="0 0 22 22" width="22" height="22" style={{ rotate: BOX_CURSORS[id] }}><path d="M1 1.5 21 8.2 11.8 11.8 8.2 21Z" fill="#ff12b8" /></svg>
                  <svg viewBox="0 0 11 11" width="11" height="11"><path d="M5.5 0v11M0 5.500h11" stroke="#d056b4" strokeWidth="1.2" /></svg>
                </div>
              </Fragment>
            ))}
          </div>
        )}
        {run.intro && <Loader key={run.n} phase={phase} />}
      </div>
    </main>
  )
}

/** Pin a popover next to a sign, keeping it on stage; the tip keeps pointing at the sign. */
function place(el, r, wanted, stage) {
  const [W, H] = [stage.clientWidth, stage.clientHeight]
  const [w, h] = [el.offsetWidth, el.offsetHeight]
  const pad = 12
  const gap = 14
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  let side = W < 700 && wanted === 'left' ? 'top' : wanted
  if (side === 'left' && r.x - gap - w < pad) side = 'bottom'
  if (side === 'top' && r.y - gap - h < pad) side = 'bottom'
  if (side === 'bottom' && r.y + r.h + gap + h > H - pad && r.y - gap - h >= pad) side = 'top'
  const x = side === 'left' ? r.x - gap - w : clamp(cx - w / 2, pad, W - w - pad)
  const y = side === 'left' ? clamp(cy - h / 2, pad, H - h - pad) : side === 'top' ? r.y - gap - h : r.y + r.h + gap
  el.dataset.side = side
  el.style.transform = `translate(${x}px,${y}px)`
  el.style.setProperty('--tx', `${clamp(cx - x, 30, w - 30)}px`)
  el.style.setProperty('--ty', `${clamp(cy - y, 30, h - 30)}px`)
}
