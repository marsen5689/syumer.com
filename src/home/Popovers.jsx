import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { emojiSets, pathMilestones, profile, projects } from '../data/siteContent'
import { external } from '../lib/external'
import { CopyIcon, GitHubIcon, MailIcon, PenIcon, TelegramIcon } from '../components/icons'

const LottiePlayer = lazy(() => import('../LottiePlayer'))
const avatar = '/images/rail/avatar.webp'

/* ── Socials: a looping deck of profile cards with an address bar on top ── */

const socials = [
  { id: 'telegram', Icon: TelegramIcon, host: 't.me/', handle: 'syumer', href: profile.telegram },
  { id: 'blog', Icon: PenIcon, host: 't.me/', handle: 'odny_sekyndy', href: profile.blog },
  { id: 'github', Icon: GitHubIcon, host: 'github.com/', handle: 'marsen5689', href: profile.github },
  { id: 'mail', Icon: MailIcon, host: 'mail@', handle: 'syumer.com', href: `mailto:${profile.email}` },
]
const N = socials.length
const wrap = d => ((((d + N / 2) % N) + N) % N) - N / 2

function SocialCard({ id, ru }) {
  if (id === 'mail') {
    return (
      <div className="sc sc-mail">
        <div className="sc-bar"><i>×</i><i className="go">↑</i></div>
        <b>{ru ? 'Привет, Marsen!' : 'Hey Marsen!'}</b>
        <p><span>{ru ? 'Кому:' : 'To:'}</span> <em>{profile.email}</em></p>
        <p><span>{ru ? 'Тема:' : 'Subject:'}</span> {ru ? 'Есть идея для бота' : 'I have a bot idea'}</p>
        <p>{ru ? 'Обсудим?' : 'Shall we talk?'}</p>
      </div>
    )
  }
  const copy = {
    telegram: { name: 'Marsen', handle: '@syumer', line: 'Telegram Product Developer', more: ru ? 'Отвечаю здесь быстрее всего' : 'The fastest way to reach me' },
    blog: { name: ru ? 'Мой блог' : 'My Blog', handle: '@odny_sekyndy', line: ru ? 'Канал в Telegram' : 'Telegram channel', more: ru ? 'Читать канал' : 'Read the channel' },
    github: { name: 'marsen5689', handle: 'github.com/marsen5689', line: 'Developer & maker', more: 'Python · React · TypeScript' },
  }[id]
  return (
    <div className={`sc sc-${id}`}>
      <div className="sc-cover" />
      <img src={avatar} alt="" draggable="false" />
      <b>{copy.name}</b>
      <small>{copy.handle}</small>
      <p>{copy.line}</p>
      <p>{copy.more}</p>
    </div>
  )
}

export function SocialsPopover({ ru, reduced }) {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const [scrubbing, setScrubbing] = useState(false)
  const [copied, setCopied] = useState(false)
  const go = useRef(() => {})

  useEffect(() => {
    const el = root.current
    const cards = [...el.querySelectorAll('.deck > a')]
    const marks = [...el.querySelectorAll('.scrub-mark')]
    let pos = 0
    let target = 0
    let raf = 0
    let idle = 0
    let drag = null

    const apply = () => {
      cards.forEach((card, i) => {
        const d = wrap(i - pos)
        const far = Math.min(1, Math.abs(d))
        card.style.transform = `translateX(${d * 66 - Math.sign(d) * Math.max(0, Math.abs(d) - 0.5) * 24}%) scale(${1 - far * 0.13})`
        card.style.zIndex = String(10 - Math.round(Math.abs(d) * 4))
        card.style.opacity = String(Math.max(0, 1 - Math.max(0, Math.abs(d) - 1) * 2))
        card.style.setProperty('--dim', String(far * 0.6))
      })
      marks.forEach((mark, i) => {
        const d = wrap(i - pos)
        mark.style.transform = `translateX(${d * 86}px)`
        mark.style.opacity = String(Math.max(0, 1 - Math.abs(d) * 0.62))
      })
      const next = ((Math.round(pos) % N) + N) % N
      setActive(next)
      cards.forEach((card, i) => { card.tabIndex = i === next ? 0 : -1 })
    }
    const tick = () => {
      pos += (target - pos) * (reduced ? 1 : 0.16)
      if (Math.abs(target - pos) < 0.002) pos = target
      apply()
      raf = pos === target ? 0 : requestAnimationFrame(tick)
      if (!raf && !drag) idle = setTimeout(() => setScrubbing(false), 220)
    }
    const run = () => { clearTimeout(idle); raf ||= requestAnimationFrame(tick) }
    go.current = i => { target = pos + wrap(i - pos); setScrubbing(true); run() }

    const down = e => { if (!e.button) drag = { x: e.clientX, from: target, moved: false } }
    const move = e => {
      if (!drag) return
      const dx = e.clientX - drag.x
      if (Math.abs(dx) > 5 && !drag.moved) { drag.moved = true; setScrubbing(true) }
      if (drag.moved) { target = drag.from - dx / 150; run() }
    }
    const up = () => {
      if (!drag) return
      if (drag.moved) {
        const travel = target - drag.from
        target = Math.abs(travel) > 0.18 ? drag.from + Math.sign(travel) * Math.max(1, Math.round(Math.abs(travel))) : drag.from
        el.dataset.dragged = ''
        setTimeout(() => delete el.dataset.dragged)
      }
      drag = null
      run()
    }
    let wheelLock = 0
    const wheel = e => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      e.preventDefault()
      if (Math.abs(d) < 6 || e.timeStamp < wheelLock) return
      wheelLock = e.timeStamp + 260
      go.current(Math.round(target) + Math.sign(d))
    }
    const key = e => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
      if (d) { e.preventDefault(); go.current(Math.round(target) + d) }
    }
    const click = e => { if ('dragged' in el.dataset) { e.preventDefault(); e.stopPropagation() } }

    const deck = el.querySelector('.deck')
    deck.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('keydown', key)
    el.addEventListener('click', click, true)
    apply()
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(idle)
      deck.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('keydown', key)
      el.removeEventListener('click', click, true)
    }
  }, [reduced])

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(id)
  }, [copied])

  const now = socials[active]
  async function copy() {
    try {
      await navigator.clipboard.writeText(now.id === 'mail' ? profile.email : now.href)
      setCopied(true)
    } catch {
      window.open(now.href, '_blank', 'noopener')
    }
  }

  return (
    <div className="pop-socials" ref={root}>
      <button type="button" className={`address${scrubbing ? ' scrubbing' : ''}`} onClick={copy} aria-label={`${ru ? 'Скопировать' : 'Copy'} ${now.host}${now.handle}`}>
        <span className="address-label">
          <now.Icon size={15} />
          {copied ? <b>{ru ? 'Скопировано' : 'Copied'}</b> : <span>{now.host}<b>{now.handle}</b></span>}
          <CopyIcon size={13} />
        </span>
        <span className="address-scrub" aria-hidden="true">
          {socials.map(s => <span key={s.id} className="scrub-mark"><s.Icon size={17} /></span>)}
        </span>
      </button>
      <div className="deck">
        {socials.map(s => (
          <a key={s.id} href={s.href} draggable="false" aria-label={`${s.host}${s.handle}`} onFocus={e => e.target.matches(':focus-visible') && go.current(socials.indexOf(s))} {...(s.id === 'mail' ? {} : external)}>
            <SocialCard id={s.id} ru={ru} />
          </a>
        ))}
      </div>
      <span className="sr-only" role="status">{copied ? (ru ? 'Скопировано' : 'Copied') : ''}</span>
    </div>
  )
}

/* ── Clock ── */

export function ClockPopover({ ru, lang }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  const [h, m, s] = [now.getHours(), now.getMinutes(), now.getSeconds()]
  const day = (h * 60 + m) / 1440
  const date = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(now)
  const hand = (angle, length, props) => <line x1="50" y1="50" x2={50 + Math.sin(angle) * length} y2={50 - Math.cos(angle) * length} strokeLinecap="round" {...props} />
  const y = v => 27 - Math.sin(v * Math.PI) * 20
  return (
    <div className="pop-clock">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <rect width="100" height="100" rx="24" fill="#111113" />
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i * Math.PI) / 30
          const long = i % 5 === 0
          return <line key={i} x1={50 + Math.sin(a) * 42} y1={50 - Math.cos(a) * 42} x2={50 + Math.sin(a) * (long ? 36 : 39)} y2={50 - Math.cos(a) * (long ? 36 : 39)} stroke={long ? '#fff' : '#66666e'} strokeWidth={long ? 1.3 : 0.7} />
        })}
        {[[12, 50, 29], [3, 77, 53.5], [6, 50, 78], [9, 23, 53.5]].map(([n, x, ny]) => <text key={n} x={x} y={ny} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="600">{n}</text>)}
        {hand(((h % 12) + m / 60) * (Math.PI / 6), 20, { stroke: '#fff', strokeWidth: 3 })}
        {hand((m + s / 60) * (Math.PI / 30), 31, { stroke: '#fff', strokeWidth: 2.2 })}
        {hand(s * (Math.PI / 30), 35, { stroke: '#9b7bff', strokeWidth: 1 })}
        <circle cx="50" cy="50" r="2.4" fill="#9b7bff" />
      </svg>
      <div>
        <p><b>{now.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}</b> {ru ? 'у вас сейчас' : 'your time'}</p>
        <p>{date}</p>
        <svg className="day-arc" viewBox="0 0 120 32" aria-hidden="true">
          <path d={`M4 ${y(0)}${Array.from({ length: 30 }, (_, i) => `L${4 + ((i + 1) / 30) * 112} ${y((i + 1) / 30)}`).join('')}`} fill="none" stroke="#4a4a52" strokeWidth="1.6" />
          <circle cx={4 + day * 112} cy={y(day)} r="3.4" fill="#9b7bff" />
        </svg>
      </div>
    </div>
  )
}

/* ── Emoji packs ── */

export function EmojiPopover({ t }) {
  return (
    <div className="pop-emoji">
      {emojiSets.map(e => (
        <a key={e.id} href={e.href} {...external}>
          <span className="pop-lottie"><Suspense fallback={null}><LottiePlayer src={e.image} className="fill" /></Suspense></span>
          <b>{e.name}</b>
          <small>{e.uses} {t.emoji_uses}</small>
        </a>
      ))}
    </div>
  )
}

/* ── Music Tg ── */

export function MusicPopover({ ru, lang }) {
  const music = projects.find(p => p.id === 'music-tg')
  return (
    <a className="pop-music" href={music.links[0].href} {...external}>
      <span className="pop-music-bars" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--i': i, '--h': `${22 + ((i * 37) % 70)}%` }} />)}</span>
      <span className="pop-music-foot">
        <img src="/images/rail/music.webp" alt="" />
        <span><b>{music.name}</b><small>{music[lang].tag}</small></span>
        <em>{ru ? 'Слушать' : 'Listen'}</em>
      </span>
    </a>
  )
}

/* ── Path ── */

export function PathPopover({ lang, ru }) {
  return (
    <ol className="pop-path">
      {pathMilestones.map(m => (
        <li key={m.year} className={m.isNow ? 'now' : undefined}>
          <small>{m.isNow ? (ru ? 'Сейчас' : 'Now') : m.year}</small>
          <b>{m[lang]}</b>
        </li>
      ))}
    </ol>
  )
}

/** Keeps the last content mounted while the bubble animates out. */
export function Bubble({ id, children, refCallback, ...props }) {
  const ref = useRef(null)
  useLayoutEffect(() => { refCallback(ref.current) }, [refCallback])
  return <div ref={ref} className="bubble-pop" data-for={id} {...props}><div className="bubble-body">{children}</div><i className="bubble-tip" /></div>
}
