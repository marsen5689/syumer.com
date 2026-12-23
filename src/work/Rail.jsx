import { useEffect, useRef } from 'react'
import { external } from '../lib/external'
import { AiDemo, AlertDemo, MusicDemo, PravkaDemo, SlovuDemo, StickerCompact } from '../components/demos'
import { createRow } from '../scene/bend'
import { FONT } from '../scene/art'
import { createEmojiCard, drawNote, drawStack } from './slides'

const demos = {
  'alert-mod': AlertDemo,
  'slovu-bot': SlovuDemo,
  'pravka-robot': PravkaDemo,
  'music-tg': MusicDemo,
  'ai-posts': AiDemo,
  'sticker-owner': StickerCompact,
}
const BLEED = 90 // room above and below the row for cards the bend pushes out

function Slide({ slide, name }) {
  switch (slide.type) {
    case 'image': return <img src={slide.src} alt={slide.alt} loading="lazy" draggable="false" />
    case 'video': return <video src={slide.src} aria-label={slide.alt} muted loop playsInline preload="metadata" />
    case 'note': return <span className="slide-note" style={{ background: slide.bg, color: slide.fg }}><small>{name}</small>{slide.text}</span>
    case 'stack': return <span className="slide-note"><small>{slide.title}</small>{slide.items.join(' · ')}</span>
    default: return <span className="slide-note" style={{ background: slide.bg, color: slide.fg }}><b>{slide.name}</b><small>{slide.facts}</small></span>
  }
}

/** One draggable strip of cards. The first card may be a live demo; the rest are painted by WebGL. */
export default function Rail({ row, lang, dark, reduced, delay, onOpen }) {
  const scroller = useRef(null)
  const canvas = useRef(null)
  const engine = useRef(null)

  useEffect(() => {
    const el = scroller.current
    let dead = false
    const cleanups = []
    // Text cards are painted once, so wait for the webfont.
    document.fonts.load(`600 40px ${FONT}`, 'Ая').catch(() => {}).then(() => {
      if (dead) return
      try {
        const cards = row.slides.map((slide, i) => {
          const card = { el: el.children[i] }
          if (slide.type === 'demo') return { ...card, live: true }
          if (slide.type === 'image') return { ...card, src: slide.src }
          if (slide.type === 'video') return { ...card, video: card.el.querySelector('video') }
          if (slide.type === 'note') return { ...card, canvas: drawNote(slide, row.name) }
          if (slide.type === 'stack') return { ...card, canvas: drawStack(slide, dark), border: true }
          const emoji = createEmojiCard(slide, reduced)
          cleanups.push(emoji.dispose)
          return { ...card, canvas: emoji.canvas, tick: emoji.tick }
        })
        engine.current = createRow({ canvas: canvas.current, scroller: el, cards, bleed: BLEED, delay, reduced })
        el.dataset.painted = ''
      } catch (error) {
        el.dataset.plain = ''
        console.warn('WebGL is unavailable, showing flat cards.', error)
      }
    })
    return () => {
      dead = true
      delete el.dataset.painted
      cleanups.forEach(f => f())
      engine.current?.dispose()
      engine.current = null
    }
  }, [row, dark, reduced, delay])

  // Mouse: grab and throw. Touch and trackpads use native scrolling.
  useEffect(() => {
    const el = scroller.current
    let drag = null
    let raf = 0
    const down = e => {
      cancelAnimationFrame(raf)
      if (e.pointerType !== 'mouse' || e.button || e.target.closest('.slide-demo button, .slide-demo a, .slide-demo label')) return
      drag = { x: e.clientX, from: el.scrollLeft, v: 0, last: e.clientX, at: performance.now(), moved: false }
    }
    const move = e => {
      if (!drag) return
      if (Math.abs(e.clientX - drag.x) > 4 && !drag.moved) { drag.moved = true; el.dataset.dragging = '' }
      if (!drag.moved) return
      const now = performance.now()
      drag.v = drag.v * 0.6 + ((drag.last - e.clientX) / Math.max(1, now - drag.at)) * 0.4
      drag.last = e.clientX
      drag.at = now
      el.scrollLeft = drag.from + drag.x - e.clientX
    }
    const up = () => {
      if (!drag) return
      const { moved } = drag
      let v = performance.now() - drag.at > 80 ? 0 : drag.v * 16
      drag = null
      if (!moved) return
      setTimeout(() => delete el.dataset.dragging)
      const glide = () => {
        el.scrollLeft += v
        v *= 0.94
        if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide)
      }
      if (!reduced) glide()
    }
    // Clicks land on flat DOM cards, but the eye sees bent ones: resolve through the bend.
    const click = e => {
      if ('dragging' in el.dataset) { e.preventDefault(); e.stopPropagation(); return }
      if (!engine.current || !e.detail || e.target.closest('.slide-demo')) return
      const i = engine.current.hit(e.clientX - el.getBoundingClientRect().left)
      const target = el.children[i]?.querySelector(':scope > button, :scope > a')
      if (target && !target.contains(e.target)) { e.preventDefault(); e.stopPropagation(); target.click() }
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('click', click, true)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true)
    }
  }, [reduced])

  const Demo = demos[row.id]
  return (
    <div className="rail" style={{ '--bleed': `${BLEED}px` }}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="rail-track" ref={scroller}>
        {row.slides.map((slide, i) => {
          const style = { '--ratio': slide.ratio }
          if (slide.type === 'demo') return <div key={i} className={`slide slide-demo project-${row.id}${row.id === 'music-tg' ? ' project dark' : ''}`} style={style}><Demo ru={lang === 'ru'} /></div>
          return (
            <div key={i} className="slide slide-flat" style={style}>
              {slide.href
                ? <a href={slide.href} draggable="false" {...external}><Slide slide={slide} name={row.name} /></a>
                : <button type="button" onClick={() => onOpen(slide.detail || row.detail)} aria-haspopup="dialog"><Slide slide={slide} name={row.name} /></button>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
