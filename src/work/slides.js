import { concepts, emojiSets, projects } from '../data/siteContent'
import { FONT, makeCanvas } from '../scene/art'

/** Rail look per project: cover picture plus the colours of its text cards, taken from that cover. */
const looks = {
  'alert-mod': { cover: 'alert', a: ['#bfe1fb', '#0e2a44'], b: ['#123a63', '#ffffff'] },
  'sticker-owner': { cover: 'sticker', a: ['#0a93ff', '#ffffff'], b: ['#e4f2ff', '#0b2c4d'] },
  'slovu-bot': { cover: 'slovu', a: ['#ff3f92', '#ffffff'], b: ['#2a0f2c', '#ffd3ec'] },
  'pravka-robot': { cover: 'pravka', a: ['#ffb800', '#1d2836'], b: ['#1d2836', '#ffc93b'] },
  'music-tg': { cover: 'music', a: ['#141826', '#5de0d3'], b: ['#e2f8f5', '#0e2b31'] },
  'ai-posts': { cover: 'ai', a: ['#0a9dff', '#ffffff'], b: ['#ffd21f', '#102a43'] },
}

const videos = { 'anim-quicksbot': 'quicksbot', 'anim-tvoyemoji': 'tvoyemoji' }

export function getRows(lang, t) {
  const rows = projects.map(p => {
    const look = looks[p.id]
    const info = p[lang]
    return {
      id: p.id,
      name: p.name,
      sub: info.sub,
      detail: p,
      slides: [
        { type: 'demo', ratio: 1.36 },
        { type: 'image', src: `/images/rail/${look.cover}.webp`, ratio: p.id === 'sticker-owner' ? 1 : 1.55, alt: p.name },
        { type: 'note', text: info.features[0], bg: look.a[0], fg: look.a[1], ratio: 1.12 },
        { type: 'note', text: info.features[1], bg: look.b[0], fg: look.b[1], ratio: 1.12 },
        { type: 'stack', items: p.stack, title: t.stack_lab, ratio: 1.3 },
      ],
    }
  })
  rows.push({
    id: 'emoji',
    name: t.emoji_title,
    sub: t.emoji_sub,
    slides: emojiSets.map((e, i) => ({
      type: 'lottie', src: e.image, name: e.name, href: e.href, ratio: 1.05,
      facts: `${e.uses} ${t.emoji_uses} · ${e.installs} ${t.emoji_installs}`,
      bg: ['#ffdf80', '#2b7bff', '#e9dfff'][i],
      fg: ['#1b1b1f', '#ffffff', '#1b1b1f'][i],
    })),
  })
  rows.push({
    id: 'concepts',
    name: t.concepts_lab,
    sub: t.concepts_sub,
    slides: concepts.map(c => (c.type === 'video'
      ? { type: 'video', src: `/images/rail/${videos[c.id]}.mp4`, ratio: 1, alt: c.title, detail: c }
      : { type: 'image', src: '/images/rail/stars.webp', ratio: 1.6, alt: c.title, detail: c })),
  })
  return rows
}

function wrapText(ctx, text, width) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word
    if (ctx.measureText(next).width > width && lines.at(-1)) lines.push(word)
    else lines[lines.length - 1] = next
  }
  return lines
}

const HEIGHT = 680 // texture height; cards are ~300px tall on screen

/** A big one-sentence card. */
export function drawNote({ text, bg, fg, ratio }, name) {
  const h = HEIGHT
  const w = Math.round(h * ratio)
  const canvas = makeCanvas(w, h)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = fg
  ctx.textBaseline = 'alphabetic'
  ctx.globalAlpha = 0.72
  ctx.font = `500 30px ${FONT}`
  ctx.fillText(name, 56, 84)
  ctx.globalAlpha = 1
  let size = 66
  let lines
  do {
    size -= 2
    ctx.font = `600 ${size}px ${FONT}`
    ctx.letterSpacing = `${-size * 0.035}px`
    lines = wrapText(ctx, text, w - 108)
  } while ((lines.length * size * 1.12 > h - 190 || Math.max(...lines.map(l => ctx.measureText(l).width)) > w - 100) && size > 30)
  lines.forEach((l, i) => ctx.fillText(l, 54, h - 62 - (lines.length - 1 - i) * size * 1.12))
  return canvas
}

/** The stack, as a pile of pills. */
export function drawStack({ items, title, ratio }, dark) {
  const h = HEIGHT
  const w = Math.round(h * ratio)
  const canvas = makeCanvas(w, h)
  const ctx = canvas.getContext('2d')
  const c = dark ? { bg: '#1d1d21', pill: '#2c2c32', ink: '#f2f2f5', dim: '#a0a0aa' } : { bg: '#ffffff', pill: '#f1f1f4', ink: '#1b1b1f', dim: '#74747d' }
  ctx.fillStyle = c.bg
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = c.dim
  ctx.font = `500 30px ${FONT}`
  ctx.fillText(title, 56, 84)
  ctx.font = `600 42px ${FONT}`
  ctx.letterSpacing = '-1px'
  const rows = [[]]
  let x = 0
  for (const item of items) {
    const width = ctx.measureText(item).width + 60
    if (x + width > w - 108 && x) { rows.push([]); x = 0 }
    rows.at(-1).push([item, x, width])
    x += width + 14
  }
  rows.forEach((row, i) => row.forEach(([item, left, width]) => {
    const top = h - 56 - (rows.length - i) * 96 + 14
    ctx.fillStyle = c.pill
    ctx.beginPath()
    ctx.roundRect(54 + left, top, width, 82, 41)
    ctx.fill()
    ctx.fillStyle = c.ink
    ctx.fillText(item, 84 + left, top + 56)
  }))
  return canvas
}

/** Animated emoji pack: a Lottie player paints into the middle of the card. */
export function createEmojiCard({ src, name, facts, bg, fg, ratio }, reduced) {
  const h = HEIGHT
  const w = Math.round(h * ratio)
  const canvas = makeCanvas(w, h)
  const ctx = canvas.getContext('2d')
  const stage = makeCanvas(360, 360)
  let player = null
  let dead = false
  import('lottie-web/build/player/lottie_light_canvas').then(({ default: lottie }) => {
    if (dead) return
    player = lottie.loadAnimation({
      renderer: 'canvas', loop: true, autoplay: !reduced, path: src,
      rendererSettings: { context: stage.getContext('2d'), clearCanvas: true, preserveAspectRatio: 'xMidYMid meet' },
    })
    if (reduced) player.addEventListener('DOMLoaded', () => player.goToAndStop(0, true))
  })
  return {
    canvas,
    tick() {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(stage, (w - 360) / 2, 92)
      ctx.fillStyle = fg
      ctx.font = `600 44px ${FONT}`
      ctx.letterSpacing = '-1.4px'
      ctx.fillText(name, 54, h - 100)
      ctx.globalAlpha = 0.8
      ctx.letterSpacing = '0px'
      ctx.font = `500 29px ${FONT}`
      ctx.fillText(facts, 54, h - 54)
      ctx.globalAlpha = 1
    },
    dispose() { dead = true; player?.destroy() },
  }
}
