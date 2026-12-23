import { THREE, clamp01, damp, easeOut } from './kit'

/**
 * Draws a row of cards as if the strip were wrapped around a cylinder: flat on the left,
 * rolling away from the viewer on the right. The real, focusable cards stay in the DOM
 * underneath; this only paints them.
 */

const vertexShader = /* glsl */ `
  uniform vec2 uView, uSize, uAt; // canvas size, card size, card position on the unrolled strip
  uniform float uOrigin, uCanvasTop, uStart;
  varying vec2 vUv;
  varying float vTurn;
  void main() {
    vUv = uv;
    float u = uAt.x + uv.x * uSize.x;
    float y = uAt.y + (1.0 - uv.y) * uSize.y;
    float start = uStart;
    float radius = uView.x * BEND_RADIUS;
    float a = clamp((u - start) / radius, 0.0, 1.5);
    float x = u > start ? start + sin(a) * radius : u;
    float z = radius * (1.0 - cos(a));
    float k = uView.x * BEND_LENS / (uView.x * BEND_LENS + z);
    x = uView.x * 0.5 + (x - uView.x * 0.5) * k;
    y = uOrigin + (y - uOrigin) * k - uCanvasTop;
    vTurn = a;
    gl_Position = vec4(x / uView.x * 2.0 - 1.0, 1.0 - y / uView.y * 2.0, z / radius * 0.5, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uAspect, uReady, uBorder, uFocus;
  uniform vec3 uEmpty;
  varying vec2 vUv;
  varying float vTurn;
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    vec2 q = abs(p) - uSize * 0.5 + RADIUS;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - RADIUS;
    float aa = max(fwidth(d), 0.5);
    float alpha = 1.0 - smoothstep(-aa, 0.0, d);
    if (alpha < 0.005) discard;
    float card = uSize.x / uSize.y;
    vec2 uv = vUv - 0.5;
    if (card > uAspect) uv.y *= uAspect / card; else uv.x *= card / uAspect;
    vec3 c = mix(uEmpty, texture2D(uMap, uv + 0.5).rgb, uReady);
    c = mix(c, vec3(0.5), uBorder * smoothstep(-1.0 - aa, -1.0 + aa, d) * 0.22);
    c = mix(c, vec3(0.04, 0.52, 1.0), uFocus * smoothstep(-3.0 - aa, -3.0 + aa, d));
    c *= 1.0 - vTurn * 0.05;
    gl_FragColor = vec4(c * alpha, alpha);
  }
`
const BEND = { START: 0.5, RADIUS: 0.95, LENS: 1.4 }
const defines = { BEND_RADIUS: BEND.RADIUS.toFixed(3), BEND_LENS: BEND.LENS.toFixed(3), RADIUS: '20.0' }

/** Where a point of the unrolled strip ends up on screen, for hit-testing. */
export function bendX(u, width, start) {
  const radius = width * BEND.RADIUS
  const a = Math.min(1.5, Math.max(0, (u - start) / radius))
  const x = u > start ? start + Math.sin(a) * radius : u
  const lens = width * BEND.LENS
  return width / 2 + (x - width / 2) * (lens / (lens + radius * (1 - Math.cos(a))))
}

export function unbendX(x, width, start) {
  let lo = -width
  let hi = width * 1.8
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (bendX(mid, width, start) < x) lo = mid
    else hi = mid
  }
  return lo
}

/* One hidden WebGL context serves every row; each row copies its picture into its own 2D canvas. */
let shared = null
function acquire() {
  if (!shared) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.setClearColor(0, 0)
    shared = { renderer, rows: new Set(), users: 0, raf: 0, last: 0 }
    const loop = now => {
      shared.raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - (shared.last || now)) / 1000)
      shared.last = now
      for (const row of shared.rows) row.draw(now, dt)
    }
    shared.raf = requestAnimationFrame(loop)
  }
  shared.users++
  return shared
}
function release() {
  if (--shared.users > 0) return
  cancelAnimationFrame(shared.raf)
  shared.renderer.dispose()
  shared.renderer.forceContextLoss()
  shared = null
}

/**
 * cards: [{ el, live?, src?, video?, canvas?, tick?, border? }]
 *  - live cards are real DOM (interactive demos): skipped here, only shifted during the entrance.
 */
export function createRow({ canvas, scroller, cards, bleed, delay = 0, reduced }) {
  const gl = acquire()
  const ctx = canvas.getContext('2d')
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const plane = new THREE.PlaneGeometry(1, 1, 40, 1)
  const loader = new THREE.TextureLoader()
  const common = { uView: { value: new THREE.Vector2(1, 1) }, uOrigin: { value: 0 }, uCanvasTop: { value: 0 }, uStart: { value: 0 } }
  let dirty = true
  let visible = false
  let entered = 0

  // The live card is flat DOM, so the bend has to begin after its resting place.
  const bendStart = () => {
    const { live, el } = cards[0]
    return Math.max(scroller.clientWidth * BEND.START, live ? el.offsetLeft + el.offsetWidth : 0)
  }

  const items = cards.map(card => {
    if (card.live) {
      if (!reduced) card.el.style.transform = 'translateX(100vw)' // waits off-screen for the entrance
      return { ...card }
    }
    const texture = card.canvas ? new THREE.CanvasTexture(card.canvas) : card.video ? new THREE.VideoTexture(card.video) : new THREE.Texture()
    texture.generateMipmaps = !card.video
    texture.minFilter = card.video ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter
    texture.colorSpace = THREE.NoColorSpace
    const uniforms = {
      ...common,
      uMap: { value: texture },
      uSize: { value: new THREE.Vector2() },
      uAt: { value: new THREE.Vector2() },
      uAspect: { value: card.canvas ? card.canvas.width / card.canvas.height : 1 },
      uReady: { value: card.canvas ? 1 : 0 },
      uBorder: { value: card.border ? 1 : 0 },
      uFocus: { value: 0 },
      uEmpty: { value: new THREE.Color(card.empty || '#ececf0') },
    }
    const item = { ...card, uniforms, texture, loading: false }
    const mesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, defines, transparent: true, premultipliedAlpha: true, depthTest: false }))
    mesh.frustumCulled = false
    scene.add(mesh)
    item.mesh = mesh
    return item
  })

  function load(item) {
    if (item.loading || !item.src) return
    item.loading = true
    loader.load(item.src, t => {
      t.colorSpace = THREE.NoColorSpace
      t.anisotropy = 8
      item.texture.dispose()
      item.texture = t
      item.uniforms.uMap.value = t
      item.uniforms.uAspect.value = t.image.width / t.image.height
      item.fade = true
      dirty = true
    })
  }

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
    for (const item of items) {
      if (visible) load(item)
      if (item.video) { if (visible && !reduced) item.video.play().catch(() => {}); else item.video.pause() }
    }
  }, { rootMargin: '160px 0px' })
  watcher.observe(canvas)
  const invalidate = () => { dirty = true }
  const sizes = new ResizeObserver(invalidate)
  sizes.observe(scroller)
  scroller.addEventListener('scroll', invalidate, { passive: true })
  scroller.addEventListener('focusin', invalidate)
  scroller.addEventListener('focusout', invalidate)
  window.addEventListener('scroll', invalidate, { passive: true })

  const row = {
    draw(now, dt) {
      if (!visible) return
      if (!entered) entered = now + delay
      const enter = reduced ? 1 : clamp01((now - entered) / 900)
      let busy = dirty || enter < 1
      for (const item of items) {
        if (item.tick) { item.tick(now / 1000); item.texture.needsUpdate = true; busy = true }
        if (item.video) {
          if (item.video.readyState >= 2) {
            if (!item.uniforms.uReady.value) item.fade = true
            item.uniforms.uAspect.value = item.video.videoWidth / item.video.videoHeight
          }
          if (!item.video.paused) busy = true
        }
        if (item.fade && item.uniforms.uReady.value < 1) {
          item.uniforms.uReady.value = item.uniforms.uReady.value > 0.98 ? 1 : damp(item.uniforms.uReady.value, 1.02, 7, dt)
          busy = true
        }
      }
      if (!busy) return
      dirty = false

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = scroller.clientWidth
      const h = scroller.clientHeight + bleed * 2
      const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)]
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph }
      const size = gl.renderer.getSize(new THREE.Vector2())
      if (size.x !== pw || size.y !== ph) gl.renderer.setSize(pw, ph, false)

      const frame = canvas.getBoundingClientRect()
      const shift = (1 - easeOut(enter)) * w * 1.1
      common.uView.value.set(w, h)
      common.uStart.value = bendStart()
      common.uOrigin.value = window.innerHeight / 2
      common.uCanvasTop.value = frame.top
      for (const item of items) {
        const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = item.el
        if (item.live) { item.el.style.transform = shift > 0.5 ? `translateX(${shift}px)` : ''; continue }
        const x = offsetLeft - scroller.scrollLeft + shift
        item.uniforms.uSize.value.set(offsetWidth, offsetHeight)
        item.uniforms.uAt.value.set(x, frame.top + bleed + offsetTop)
        item.uniforms.uFocus.value = item.el.contains(document.activeElement) && document.activeElement.matches(':focus-visible') ? 1 : 0
        item.mesh.visible = x < w * 1.7 && x + offsetWidth > 0
      }
      gl.renderer.render(scene, camera)
      ctx.clearRect(0, 0, pw, ph)
      ctx.drawImage(gl.renderer.domElement, 0, 0)
    },
    /** Which card sits under a point of the row, in row pixels. */
    hit(x) {
      const u = unbendX(x, scroller.clientWidth, bendStart()) + scroller.scrollLeft
      return items.findIndex(({ el }) => u >= el.offsetLeft && u <= el.offsetLeft + el.offsetWidth)
    },
    dispose() {
      gl.rows.delete(row)
      watcher.disconnect()
      sizes.disconnect()
      scroller.removeEventListener('scroll', invalidate)
      scroller.removeEventListener('focusin', invalidate)
      scroller.removeEventListener('focusout', invalidate)
      window.removeEventListener('scroll', invalidate)
      plane.dispose()
      for (const item of items) {
        if (item.live) { item.el.style.transform = ''; continue }
        item.texture.dispose()
        item.mesh.material.dispose()
      }
      release()
    },
  }
  gl.rows.add(row)
  return row
}
