import { lazy, Suspense, useEffect, useState } from 'react'
import { stickerBot } from '../data/stickerBot'
import { external } from '../lib/external'
import { Checklist, PauseIcon, PlayIcon, SkipIcon, Toggle } from './ui'

// Loaded lazily so the Lottie runtime stays out of the main bundle.
const LottiePlayer = lazy(() => import('../LottiePlayer'))

/* Alert Mod — a deleted message surfaces as a notification when the switch is on. */
export function AlertDemo({ ru }) {
  const [on, setOn] = useState(true)
  const quote = ru ? 'Встретимся в 7?' : 'See you at 7?'
  return (
    <div className="demo demo-alert">
      <div className="bubble">{quote}<small>12:41</small></div>
      <div className={`notice${on ? ' show' : ''}`} aria-hidden={!on}>
        <span className="notice-icon">↺</span>
        <div>
          <b>Alert Mod</b>
          <p>{ru ? `Собеседник удалил: «${quote}»` : `Deleted by them: “${quote}”`}</p>
        </div>
      </div>
      <label className="demo-row">
        <span>{ru ? 'Алерты об удалении' : 'Deleted-message alerts'}</span>
        <Toggle checked={on} onChange={setOn} label={ru ? 'Алерты об удалении' : 'Deleted-message alerts'} />
      </label>
    </div>
  )
}

/* Slovu Bot — press play and the voice note is "transcribed" word by word. */
export function SlovuDemo({ ru }) {
  const text = ru ? 'Привет! Скинь договор до вечера, я посмотрю.' : "Hey! Send me the contract by tonight, I'll take a look."
  const words = text.split(' ')
  const [playing, setPlaying] = useState(false)
  const [n, setN] = useState(0)
  const done = n >= words.length
  const running = playing && !done

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setN(v => v + 1), 260)
    return () => clearInterval(id)
  }, [running])

  function toggle() {
    if (done) { setN(0); setPlaying(true) } else setPlaying(p => !p)
  }

  return (
    <div className="demo demo-voice">
      <div className="voice-card">
        <button type="button" className="play-dot" onClick={toggle} aria-label={running ? (ru ? 'Пауза' : 'Pause') : (ru ? 'Воспроизвести' : 'Play')}>
          {running ? <PauseIcon /> : <PlayIcon />}
        </button>
        <div className={`wave${running ? ' running' : ''}`} aria-hidden="true">
          {Array.from({ length: 30 }, (_, i) => <i key={i} style={{ '--h': `${10 + ((i * 17) % 30)}px`, '--i': i }} />)}
        </div>
        <small>0:42</small>
      </div>
      <div className="transcript-card" aria-live="polite">
        <span>↳ Slovu Bot</span>
        {n === 0
          ? <><div className="skeleton" /><div className="skeleton short" /></>
          : <p>{words.slice(0, n).join(' ')}{!done && <b className="caret" />}</p>}
      </div>
    </div>
  )
}

const pravkaRules = ru => [
  { id: 'sign', label: ru ? 'Подпись канала' : 'Channel signature' },
  { id: 'links', label: ru ? 'Замена ссылок' : 'Link replacement' },
  { id: 'react', label: ru ? 'Первые реакции' : 'First reactions' },
  { id: 'stars', label: 'Telegram Stars' },
]

/* Pravka Robot — rules the bot applies to every post. */
export function PravkaDemo({ ru }) {
  const [checked, setChecked] = useState({ sign: true, links: true, react: false, stars: false })
  return (
    <div className="demo demo-rules">
      <div className="rules-card">
        <Checklist items={pravkaRules(ru)} checked={checked} onToggle={id => setChecked(c => ({ ...c, [id]: !c[id] }))} />
      </div>
    </div>
  )
}

const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/* Music Tg — a working mini player. */
export function MusicDemo({ ru }) {
  const total = 192
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT(v => (v >= total ? 0 : v + 1)), 1000)
    return () => clearInterval(id)
  }, [playing])

  return (
    <div className="demo demo-player">
      <div className={`cover${playing ? ' spinning' : ''}`} aria-hidden="true"><i /></div>
      <div className="player-info">
        <b>{ru ? 'Музыка, где угодно' : 'Music, wherever you are'}</b>
        <span>{ru ? 'Telegram · Избранное' : 'Telegram · Saved Messages'}</span>
        <div className="scrub" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={t}><i style={{ width: `${(t / total) * 100}%` }} /></div>
        <div className="times"><span>{fmt(t)}</span><span>{fmt(total)}</span></div>
        <div className="transport">
          <button type="button" onClick={() => setT(0)} aria-label={ru ? 'Сначала' : 'Restart'}><SkipIcon back /></button>
          <button type="button" className="play-main" onClick={() => setPlaying(p => !p)} aria-label={playing ? (ru ? 'Пауза' : 'Pause') : (ru ? 'Воспроизвести' : 'Play')}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button type="button" onClick={() => setT(0)} aria-label={ru ? 'Следующий' : 'Next'}><SkipIcon /></button>
        </div>
      </div>
    </div>
  )
}

/* Sticker Owner Bot — the user's sticker (right, as the sender) and the bot's real reply (left), rebuilt as HTML. */
export function StickerDemo({ ru, compact }) {
  const t = stickerBot[ru ? 'ru' : 'en'].demo
  const ex = stickerBot.example
  const [expanded, setExpanded] = useState(false)
  const packs = expanded ? ex.packs : ex.packs.slice(0, 2)
  const toggleList = () => setExpanded(e => !e)

  return (
    <div className={`demo demo-sticker${compact ? ' compact' : ''}`}>
      <div className="duck-row" aria-hidden="true">
        <div className="duck">
          <Suspense fallback={<span className="duck-fallback">🦆</span>}>
            <LottiePlayer src={ex.lottie} className="duck-lottie" />
          </Suspense>
        </div>
      </div>
      <div className="msg-wrap">
        <img className="msg-avatar" src={stickerBot.icon} alt="" />
        <div className="msg-col">
          <div className="msg">
            <div>🖼 <a className="msg-link" href={ex.pack.href} {...external}>{ex.pack.title}</a></div>
            <div>{t.type} <code>{ex.pack.items}</code></div>
            <div>{t.short} <code>{ex.pack.short}</code></div>
            <div>📦 {t.created}</div>
            <div className="msg-owner">
              <div>
                👤 {t.owner}{' '}
                <span className="verified" aria-hidden="true"><Suspense fallback={null}><LottiePlayer src={ex.verified} className="verified-lottie" /></Suspense></span>{' '}
                {ex.owner.name} (<span className="msg-link">@{ex.owner.username}</span> | id <code>{ex.owner.id}</code>)
              </div>
              <div>📅 {t.age}</div>
            </div>
            <blockquote className="msg-quote">
              <div><b>📦 {t.known}</b> ({ex.total})</div>
              <ol>
                {packs.map(([slug, name]) => <li key={slug}><a className="msg-link good" href={`https://t.me/addstickers/${slug}`} {...external}>{name}</a></li>)}
              </ol>
              {expanded && <div>{t.more.replace('{n}', ex.moreCount)}<a className="msg-link" href={ex.moreHref} {...external}>{t.moreLink}</a>)</div>}
              <button type="button" className={`quote-toggle${expanded ? ' open' : ''}`} onClick={toggleList} aria-expanded={expanded} aria-label={expanded ? t.collapse : t.expand}>⌄</button>
            </blockquote>
            <div className="msg-foot">{t.uploaded}</div>
          </div>
          {!compact && (
            <div className="kbd-row">
              <a className="kbd" href={ex.pack.href} {...external}>{t.open} 📦</a>
              <button type="button" className="kbd" aria-pressed={expanded} onClick={toggleList}>{t.find} 🔎</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* The home-page tile: same demo, trimmed so it is no taller than its neighbours. */
export function StickerCompact({ ru }) {
  return <StickerDemo ru={ru} compact />
}

/* AI Posts — pipeline steps light up in sequence (CSS-only, respects reduced motion). */
export function AiDemo({ ru }) {
  const steps = ru ? ['Источники', 'Фильтр', 'Рерайт', 'Публикация'] : ['Sources', 'Filter', 'Rewrite', 'Publish']
  const icons = ['≡', '⌕', '✦', '↗']
  return (
    <div className="demo demo-ai">
      <div className="browser" aria-hidden="true">
        <div className="browser-bar"><i /><i /><i /><span>ai-posts / pipeline</span></div>
        <div className="pipeline">
          {steps.map((s, i) => (
            <div className="step" key={s} style={{ '--i': i }}><i>{icons[i]}</i><b>{s}</b></div>
          ))}
        </div>
        <svg className="spark" viewBox="0 0 300 80" preserveAspectRatio="none">
          <defs><linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6366f1" stopOpacity=".22" /><stop offset="1" stopColor="#6366f1" stopOpacity="0" /></linearGradient></defs>
          <path d="M0 52 C25 20 45 24 70 40 S115 66 145 52 S200 22 230 36 S275 50 300 30 V80 H0 Z" fill="url(#spark-fill)" />
          <path d="M0 52 C25 20 45 24 70 40 S115 66 145 52 S200 22 230 36 S275 50 300 30" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}
