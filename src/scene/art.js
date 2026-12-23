/**
 * Everything that is *drawn* on the signpost: pictograms, faces, LED screens, stickers.
 * Plain 2D canvas functions, so they can feed WebGL textures and DOM canvases alike.
 */

export const palette = {
  blue: '#0a84ff',
  yellow: '#ffb400',
  violet: '#7c4dff',
  night: '#190f2e',
  ink: '#2a2a31',
}

export const FONT = '"Inter Variable", Inter, system-ui, sans-serif'

export function makeCanvas(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas
}

function line(ctx, points, width) {
  ctx.lineWidth = width
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
}

/* ── The walking man ───────────────────────────────────────────
   A two-bone skeleton per limb; `phase` runs 0..2π per stride. */
const limb = ([x, y], a, len) => [x + Math.sin(a) * len, y + Math.cos(a) * len]

export function drawWalker(ctx, { x, y, size, phase = 0, color, bag = 1, spinner = null }) {
  const bob = Math.abs(Math.sin(phase)) * 0.18
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 10, size / 10)
  ctx.translate(0, -bob)
  ctx.strokeStyle = ctx.fillStyle = color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const neck = [0.35, -2.5]
  const hip = [-0.25, 0.3]

  if (spinner === null) {
    ctx.beginPath()
    ctx.arc(0.85, -4.25, 0.95, 0, Math.PI * 2)
    ctx.fill()
  } else {
    // While loading, the head is a spinner.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      ctx.globalAlpha = 0.25 + 0.75 * (((i / 8 - spinner) % 1 + 1) % 1)
      line(ctx, [[0.85 + Math.cos(a) * 0.55, -4.25 + Math.sin(a) * 0.55], [0.85 + Math.cos(a) * 0.95, -4.25 + Math.sin(a) * 0.95]], 0.24)
    }
    ctx.globalAlpha = 1
  }

  line(ctx, [neck, hip], 1.75)

  for (const offset of [0, Math.PI]) {
    const p = phase + offset
    const thigh = 0.12 + 0.55 * Math.sin(p)
    const knee = 0.12 + 0.85 * Math.max(0, Math.cos(p))
    const k = limb(hip, thigh, 2.15)
    line(ctx, [hip, k, limb(k, thigh - knee, 2.2)], 1)
  }

  const shoulder = [0.3, -2.7]
  const front = 0.55 * Math.sin(phase + Math.PI)
  const e1 = limb(shoulder, front, 1.55)
  line(ctx, [shoulder, e1, limb(e1, front + 0.75, 1.45)], 0.72)

  const back = 0.55 * Math.sin(phase)
  const e2 = limb(shoulder, back - 0.12, 1.6)
  const hand = limb(e2, back + 0.3, 1.4)
  line(ctx, [shoulder, e2, hand], 0.72)

  // The briefcase: swells to fill the sign when you open the projects.
  ctx.translate(hand[0], hand[1])
  ctx.rotate(-back * 0.35)
  ctx.scale(bag, bag)
  ctx.lineWidth = 0.28
  ctx.beginPath()
  ctx.roundRect(-0.45, 0.05, 0.9, 0.7, 0.2)
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(-1.25, 0.5, 2.5, 1.75, 0.28)
  ctx.fill()
  ctx.restore()
}

/* ── Sign faces ──────────────────────────────────────────────── */

export function drawWork(ctx, w, h, { phase, bag }) {
  ctx.fillStyle = palette.yellow
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#e39c00'
  ctx.lineWidth = w * 0.062
  for (let i = -6; i < 14; i++) line(ctx, [[i * w * 0.125, h + 20], [i * w * 0.125 + h * 0.62, -20]], ctx.lineWidth)
  drawWalker(ctx, { x: w * 0.48, y: h * 0.53, size: h * 0.66, phase, color: palette.ink, bag })
}

export function drawPlate(ctx, w, h, text) {
  ctx.fillStyle = palette.yellow
  ctx.fillRect(0, 0, w, h)
  fitText(ctx, text, { x: w / 2, y: h * 0.53, max: w * 0.88, size: h * 0.62, weight: 600, color: palette.ink })
}

/** `slide` 0..1 swaps the label for a run of chevrons. */
export function drawSocials(ctx, w, h, { text, slide, time }) {
  ctx.fillStyle = palette.blue
  ctx.fillRect(0, 0, w, h)
  const chevron = x => {
    ctx.fillStyle = '#fff'
    const s = h * 0.33
    ctx.beginPath()
    ctx.moveTo(x, h / 2)
    ctx.lineTo(x + s, h / 2 - s)
    ctx.lineTo(x + s * 1.75, h / 2 - s)
    ctx.lineTo(x + s * 0.75, h / 2)
    ctx.lineTo(x + s * 1.75, h / 2 + s)
    ctx.lineTo(x + s, h / 2 + s)
    ctx.closePath()
    ctx.fill()
  }
  const ease = slide * slide * (3 - 2 * slide)
  const step = w * 0.27
  const run = (time * w * 0.42) % step
  ctx.save()
  ctx.globalAlpha = 1 - ease
  chevron(w * 0.085 - ease * w * 0.3)
  fitText(ctx, text, { x: w * 0.63 - ease * w * 0.75, y: h * 0.53, max: w * 0.6, size: h * 0.52, weight: 600, color: '#fff' })
  ctx.globalAlpha = ease
  for (let i = 0; i < 6; i++) chevron(w * 0.06 + i * step - run + (1 - ease) * w * 0.5)
  ctx.restore()
}

function fitText(ctx, text, { x, y, max, size, weight, color }) {
  ctx.font = `${weight} ${size}px ${FONT}`
  const width = ctx.measureText(text).width
  if (width > max) ctx.font = `${weight} ${(size * max) / width}px ${FONT}`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

/* ── Marsen, as a warning sign ───────────────────────────────── */

export function drawFace(ctx, w, h, { lookX = 0, lookY = 0, blink = 0, dizzy = 0, time = 0 }) {
  const c = { bg: '#dedee1', skin: '#ececee', dark: '#9d9da3', mid: '#b4b4ba', deep: '#7f7f86' }
  ctx.fillStyle = c.bg
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.scale(w / 1000, w / 1000)
  ctx.lineCap = ctx.lineJoin = 'round'

  // Hoodie, with the hood standing up behind the neck
  ctx.fillStyle = c.dark
  ctx.beginPath()
  ctx.moveTo(180, 900)
  ctx.bezierCurveTo(210, 790, 300, 770, 345, 720)
  ctx.bezierCurveTo(400, 655, 600, 655, 655, 720)
  ctx.bezierCurveTo(700, 770, 790, 790, 820, 900)
  ctx.fill()
  ctx.fillStyle = c.deep
  ctx.beginPath()
  ctx.ellipse(500, 752, 128, 62, 0, 0, Math.PI * 2)
  ctx.fill()

  const wobble = dizzy ? Math.sin(time * 9) * 0.06 * dizzy : 0
  ctx.translate(500 + lookX * 10, 590 + lookY * 7)
  ctx.scale(1.1, 1.1)
  ctx.rotate(wobble + lookX * 0.03)

  // Ears, neck, head
  ctx.fillStyle = c.skin
  ctx.fillRect(-52, 90, 104, 90)
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(s * 143, 18, 27, 40, s * 0.18, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.moveTo(-138, -60)
  ctx.bezierCurveTo(-146, 70, -100, 158, 0, 160)
  ctx.bezierCurveTo(100, 158, 146, 70, 138, -60)
  ctx.bezierCurveTo(120, -170, -120, -170, -138, -60)
  ctx.fill()

  // Short spiky hair
  ctx.fillStyle = c.dark
  ctx.beginPath()
  ctx.moveTo(-146, 12)
  ctx.lineTo(-164, -70)
  ctx.lineTo(-184, -98)
  ctx.lineTo(-150, -122)
  ctx.lineTo(-150, -164)
  ctx.lineTo(-104, -166)
  ctx.lineTo(-84, -206)
  ctx.lineTo(-38, -184)
  ctx.lineTo(4, -220)
  ctx.lineTo(34, -186)
  ctx.lineTo(88, -202)
  ctx.lineTo(100, -162)
  ctx.lineTo(148, -158)
  ctx.lineTo(146, -114)
  ctx.lineTo(182, -88)
  ctx.lineTo(160, -56)
  ctx.lineTo(146, 12)
  ctx.lineTo(126, -42)
  ctx.lineTo(96, -88)
  ctx.lineTo(66, -58)
  ctx.lineTo(34, -92)
  ctx.lineTo(0, -56)
  ctx.lineTo(-38, -90)
  ctx.lineTo(-68, -54)
  ctx.lineTo(-100, -84)
  ctx.lineTo(-126, -40)
  ctx.closePath()
  ctx.fill()

  ctx.translate(lookX * 13, lookY * 9)

  // Heavy brows
  ctx.strokeStyle = c.deep
  line(ctx, [[-98, -22 - dizzy * 16], [-32, -20 + dizzy * 6]], 19)
  line(ctx, [[32, -20 + dizzy * 6], [98, -22 - dizzy * 16]], 19)

  for (const s of [-1, 1]) {
    const ex = s * 63
    if (dizzy > 0.02) {
      ctx.lineWidth = 8
      ctx.beginPath()
      for (let i = 0; i <= 44; i++) {
        const a = i * 0.36 + time * 7 * s
        const r = 2 + i * 0.75
        ctx[i ? 'lineTo' : 'moveTo'](ex + Math.cos(a) * r, 26 + Math.sin(a) * r)
      }
      ctx.stroke()
    } else if (blink > 0.75) {
      line(ctx, [[ex - 26, 30], [ex, 38], [ex + 26, 30]], 9)
    } else {
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.ellipse(ex, 27, 30, 23 * (1 - blink), 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.save()
      ctx.clip()
      ctx.fillStyle = '#6a6a71'
      ctx.beginPath()
      ctx.arc(ex + lookX * 13, 27 + lookY * 9, 18, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(ex + lookX * 13 + 7, 20 + lookY * 9, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }

  ctx.strokeStyle = c.mid
  line(ctx, [[-10, 72], [2, 79], [13, 72]], 7)
  ctx.strokeStyle = c.deep
  ctx.lineWidth = 9
  ctx.beginPath()
  if (dizzy > 0.02) {
    ctx.moveTo(-44, 112)
    for (let i = 0; i <= 16; i++) ctx.lineTo(-44 + i * 5.5, 112 + Math.sin(i * 1.1 + time * 8) * 7)
  } else {
    ctx.moveTo(-42, 104)
    ctx.quadraticCurveTo(4, 140, 48, 98)
  }
  ctx.stroke()
  ctx.restore()

  if (dizzy > 0.02) {
    ctx.fillStyle = '#fff'
    for (let i = 0; i < 4; i++) {
      const a = time * 2.6 + (i * Math.PI) / 2
      star(ctx, w * (0.5 + Math.cos(a) * 0.21), h * (0.36 + Math.sin(a) * 0.035), w * 0.026 * dizzy, 0.35)
    }
  }
}

export function star(ctx, x, y, r, pinch = 0.32) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2
    const k = i % 2 ? r * pinch : r
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k)
  }
  ctx.closePath()
  ctx.fill()
}

/* ── LED lamps ───────────────────────────────────────────────── */

const glyphs = {
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '01110 10000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 01110',
  ':': '0 0 1 0 1 0 0', ' ': '000 000 000 000 000 000 000', '-': '000 000 000 111 000 000 000',
  M: '10001 11011 10101 10101 10001 10001 10001', U: '10001 10001 10001 10001 10001 10001 01110',
  S: '01111 10000 10000 01110 00001 00001 11110', I: '111 010 010 010 010 010 111',
  C: '01110 10001 10000 10000 10000 10001 01110', T: '11111 00100 00100 00100 00100 00100 00100',
  G: '01110 10001 10000 10111 10001 10001 01110',
}

const icons = [
  // heart, star, smile: what the emoji lamp cycles through
  '0011000001100 0111100011110 1111110111111 1111111111111 1111111111111 0111111111110 0011111111100 0001111111000 0000111110000 0000011100000 0000001000000',
  '0000001000000 0000011100000 0000011100000 0000111110000 1111111111111 0111111111110 0001111111000 0001111111000 0011111111100 0011100011100 0110000000110',
  '0001111111000 0010000000100 0100000000010 1000100010001 1000100010001 1000000000001 1001000001001 1000111110001 0100000000010 0010000000100 0001111111000',
].map(s => s.split(' '))

const COLS = 34

function dot(ctx, cell, x, y, color) {
  ctx.fillStyle = color
  ctx.fillRect(x * cell + cell * 0.12, y * cell + cell * 0.12, cell * 0.76, cell * 0.76)
}

function ledText(ctx, cell, text, x, y, color) {
  for (const ch of text) {
    const rows = glyphs[ch].split(' ')
    rows.forEach((row, j) => [...row].forEach((bit, i) => {
      if (bit === '1' && x + i >= 0 && x + i < COLS) dot(ctx, cell, x + i, y + j, color)
    }))
    x += rows[0].length + 1
  }
  return x
}

const ledWidth = text => [...text].reduce((w, ch) => w + glyphs[ch].indexOf(' ') + 1, -1)

export function drawLamp(ctx, size, kind, { time, active }) {
  const cell = size / COLS
  ctx.fillStyle = palette.night
  ctx.fillRect(0, 0, size, size)
  const glow = ctx.createRadialGradient(size / 2, size * 0.62, 0, size / 2, size / 2, size * 0.6)
  glow.addColorStop(0, '#3a2566')
  glow.addColorStop(1, palette.night)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, size, size)
  const on = '#efe7ff'

  if (kind === 'clock') {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const text = `${hh}:${mm}`
    const x = Math.floor((COLS - ledWidth(text)) / 2)
    ledText(ctx, cell, hh, x, 14, on)
    if (time % 1 < 0.6) ledText(ctx, cell, ':', x + ledWidth(hh) + 1, 14, on)
    ledText(ctx, cell, mm, x + ledWidth(`${hh}:`) + 1, 14, on)
  } else if (kind === 'emoji') {
    const step = time / 2.2
    const icon = icons[Math.floor(step) % icons.length]
    const t = step % 1
    const hop = Math.round(Math.abs(Math.sin(time * (active ? 7 : 2.8))) * 2)
    const colors = ['#ff7ab0', '#ffd35c', '#9fe8ff']
    icon.forEach((row, j) => {
      if (j / icon.length > t * 8 || (1 - t) * 8 < j / icon.length) return
      ;[...row].forEach((bit, i) => bit === '1' && dot(ctx, cell, i + 10, j + 12 - hop, colors[Math.floor(step) % 3]))
    })
  } else if (active) {
    for (let i = 0; i < 11; i++) {
      const v = Math.sin(time * 6 + i * 1.3) * Math.sin(time * 3.7 + i * 0.6)
      const n = 2 + Math.round(Math.abs(v) * 8)
      for (let j = -n; j < n; j++) for (let k = 0; k < 2; k++) dot(ctx, cell, 1 + i * 3 + k, 17 + j, on)
    }
  } else {
    const text = 'MUSIC TG - '
    const loop = ledWidth(text) + 1
    let x = -Math.floor((time * 9) % loop)
    while (x < COLS) x = ledText(ctx, cell, text, x, 14, on)
  }

  // Glass highlight
  ctx.fillStyle = 'rgba(255,255,255,.34)'
  ctx.beginPath()
  ctx.ellipse(size * 0.7, size * 0.24, size * 0.085, size * 0.06, 0.4, 0, Math.PI * 2)
  ctx.fill()
}

export function drawHousing(ctx, w, h) {
  ctx.fillStyle = palette.violet
  ctx.fillRect(0, 0, w, h)
  const cellH = h / 3
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = '#a98aff'
    ctx.lineWidth = w * 0.018
    ctx.beginPath()
    ctx.roundRect(w * 0.045, i * cellH + w * 0.045, w * 0.91, cellH - w * 0.09, w * 0.13)
    ctx.stroke()
    ctx.fillStyle = '#efe7ff'
    for (const [x, y] of [[0.13, 0.13], [0.87, 0.13], [0.13, 0.87], [0.87, 0.87]]) {
      ctx.beginPath()
      ctx.arc(x * w, i * cellH + y * cellH, w * 0.026, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

/* ── Stickers and tape ───────────────────────────────────────── */

export function drawHazard(ctx, w, h) {
  ctx.fillStyle = palette.yellow
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#1d1d22'
  const n = 5
  const step = w / n
  for (let i = -8; i < n + 8; i++) line(ctx, [[i * step, h + 30], [i * step + (h + 60) * 0.8, -30]], step * 0.4)
}

export function drawTag(ctx, w, h, { text, bg, fg }) {
  ctx.clearRect(0, 0, w, h)
  const b = h * 0.09
  const shape = inset => {
    ctx.beginPath()
    ctx.roundRect(inset, inset, w - inset * 2, h - inset * 2, h * 0.2 - inset * 0.5)
    ctx.fill()
  }
  ctx.fillStyle = '#fff'
  shape(0)
  ctx.fillStyle = bg
  shape(b)
  fitText(ctx, text, { x: w / 2, y: h * 0.53, max: w * 0.78, size: h * 0.5, weight: 700, color: fg })
}

/** Rounded picture sticker with a die-cut white rim; crops the centre of `img`. */
export function drawPicture(ctx, w, h, img, zoom = 1) {
  ctx.clearRect(0, 0, w, h)
  const b = w * 0.06
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, w * 0.26)
  ctx.fill()
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(b, b, w - b * 2, h - b * 2, w * 0.21)
  ctx.clip()
  const s = Math.min(img.width, img.height) / zoom
  ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, b, b, w - b * 2, h - b * 2)
  ctx.restore()
}

export function drawSparkles(ctx, w, h) {
  ctx.clearRect(0, 0, w, h)
  const spots = [[0.56, 0.42, 0.36], [0.2, 0.3, 0.17], [0.34, 0.8, 0.18]]
  for (const [grow, color] of [[1.35, '#fff'], [1, '#ffd21f']]) {
    ctx.fillStyle = color
    for (const [x, y, r] of spots) star(ctx, x * w, y * h, r * w * grow, grow > 1 ? 0.46 : 0.34)
  }
}
