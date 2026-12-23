import {
  THREE, canvasTexture, clamp01, damp, disposeAll, easeInOut, easeOut, makeRenderer, material, partUniforms, pipePath, planarUV, roundedPoly, roundedRect,
} from './kit'
import {
  FONT, drawFace, drawHazard, drawHousing, drawLamp, drawPicture, drawPlate, drawSocials, drawSparkles, drawTag, drawWork, makeCanvas, palette,
} from './art'

const FOV = 22
const UNITS_TALL = 12.9 // how much of the pole the stage shows, top to bottom
const UNITS_WIDE = 11.6
const OUTLINE = 0.024
const GREY = '#c4c4cb'
const LAMPS = ['clock', 'emoji', 'music']

// Intro, in seconds. A blueprint turns to face us while three cursors drag selection boxes over it;
// whatever is inside a box is finished. The rest snaps in, then the pole spins aside for the text.
const TURN = 3.1
const BOXES = {
  light: { at: 1.1, time: 0.95, from: [1.05, 0.62], to: [1.02, 0.9] },
  face: { at: 1.6, time: 0.7, from: [0.72, -0.08], to: [0.9, 0.26] },
  socials: { at: 2.0, time: 0.65, from: [-0.06, 0.3], to: [0.06, 0.92] },
}
const SNAP = { work: 2.85, pole: 3.0, light: 3.0, face: 3.0, socials: 3.0 }
const SNAP_TIME = 0.32
const MOVE = 3.75
const MOVE_TIME = 1.05

/**
 * The 3D signpost. It renders into `holder` and reports, on every frame, where each sign
 * sits on screen, so ordinary HTML buttons and popovers can be laid on top of it.
 */
export function createSignpost({ holder, texts, intro, reduced, onFrame, onPhase, paper }) {
  const renderer = makeRenderer(holder)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 70)
  const distance = UNITS_TALL / 2 / Math.tan((FOV * Math.PI) / 360)
  camera.position.set(0, 0.25, distance)
  const root = new THREE.Group()
  scene.add(root)

  /* ── Parts ── */
  const parts = {}
  const paperColor = new THREE.Color(paper || '#ffffff')
  for (const key of ['pole', 'face', 'light', 'socials', 'work']) parts[key] = { uniforms: partUniforms(paperColor), meshes: [], wires: [] }

  function add(key, parent, geometry, options, { wire = true, wireGeometry, bounds = true, ghost = 1 } = {}) {
    const mesh = new THREE.Mesh(geometry, material(parts[key].uniforms, { ghost: wire && intro ? ghost : 0, ...options }))
    parent.add(mesh)
    if (bounds) parts[key].meshes.push(mesh)
    if (wire && intro) {
      const lines = new THREE.LineSegments(new THREE.EdgesGeometry(wireGeometry || geometry, 18), material(parts[key].uniforms, { color: ghost > 1 ? '#35b2ea' : '#7fd0f0', wire: true }))
      mesh.add(lines)
      parts[key].wires.push(lines)
    }
    return mesh
  }
  const outline = (key, parent, geometry) => add(key, parent, geometry, { color: GREY, side: THREE.BackSide }, { wire: false, bounds: false })

  const node = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }

  /** A plate with a white rim: extruded body + inflated back-face hull for the outline. */
  function plate(key, parent, shape, { depth = 0.12, border = 0.1, color = '#ffffff', shade = 0.14 } = {}) {
    const extrude = grow => new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSize: border + grow, bevelThickness: 0.035 + grow, bevelSegments: 3, curveSegments: 10,
    })
    outline(key, parent, extrude(OUTLINE))
    add(key, parent, extrude(0), { color, shade })
    return depth + 0.035 + 0.008
  }

  function print(key, parent, geometry, canvas, z = 0, options = {}, blueprint = { wire: false }) {
    const map = canvasTexture(canvas)
    const mesh = add(key, parent, geometry, { map, ...options }, { ...blueprint, bounds: false })
    mesh.position.z = z
    return map
  }

  function pipe(key, parent, path, radius, { color = '#ffffff', segments = 60 } = {}) {
    outline(key, parent, new THREE.TubeGeometry(path, segments, radius + OUTLINE, 14))
    return add(key, parent, new THREE.TubeGeometry(path, segments, radius, 14), { color, shade: 0.12 }, { ghost: 2, wireGeometry: new THREE.TubeGeometry(path, segments, radius, 5) })
  }

  /* Pole */
  const R = 0.46
  const tube = (r, h, seg = 44) => new THREE.CylinderGeometry(r, r, h, seg, 1, true)
  outline('pole', root, tube(R + OUTLINE, 40))
  add('pole', root, tube(R, 40), { shade: 0.13 }, { wireGeometry: tube(R, 40, 10), bounds: false })
  for (const [y, h] of [[1.78, 0.62], [-4.35, 0.42]]) {
    const clamp = node(root, 0, y)
    outline('pole', clamp, new THREE.CylinderGeometry(R + 0.09 + OUTLINE, R + 0.09 + OUTLINE, h + OUTLINE * 2, 44))
    add('pole', clamp, new THREE.CylinderGeometry(R + 0.09, R + 0.09, h, 44), { shade: 0.1 }, { wireGeometry: tube(R + 0.09, h, 10) })
  }

  /** Something wrapped around the pole: tape or a sticker. */
  function wrap(canvas, { y, height, angle = 0, arc = Math.PI * 2, lift = 0.006, tilt = 0 }) {
    const geometry = new THREE.CylinderGeometry(R + lift, R + lift, height, 40, 1, true, angle - arc / 2, arc)
    const holderNode = node(root, 0, y)
    holderNode.rotation.z = tilt
    return print('pole', holderNode, geometry, canvas, 0, { transparent: true, shade: 0.1 })
  }
  const hazard = makeCanvas(1024, 520)
  drawHazard(hazard.getContext('2d'), 1024, 520)
  wrap(hazard, { y: -3.62, height: 1.42 })

  const textures = []
  function sticker({ src, zoom, text, bg, fg, ...where }) {
    const canvas = makeCanvas(256, text ? 110 : 256)
    const ctx = canvas.getContext('2d')
    if (text) drawTag(ctx, 256, 110, { text, bg, fg })
    const map = wrap(canvas, { arc: (text ? 1.05 : 0.8) / R, height: text ? 0.45 : 0.8, lift: 0.014, ...where })
    if (src) {
      const img = new Image()
      img.onload = () => { drawPicture(ctx, 256, 256, img, zoom); map.needsUpdate = true }
      img.src = src
    }
    textures.push(map)
  }
  sticker({ src: '/images/rail/slovu.webp', zoom: 1.5, y: -3.28, angle: -0.42 })
  sticker({ src: '/images/rail/sticker.webp', zoom: 1.12, y: -5.12, angle: 0.35 })
  sticker({ src: '/images/rail/pravka.webp', zoom: 1.05, y: -5.85, angle: -0.4 })
  sticker({ src: '/images/rail/music.webp', zoom: 1.35, y: 6.2, angle: 0.45 })
  sticker({ text: '@syumer', bg: palette.blue, fg: '#fff', y: 1.22, angle: 0.02, arc: 1.75, height: 0.35 })

  /* Warning triangle with the face */
  const face = node(root, 0.12, 4.12, 0.62)
  const triangle = roundedPoly([[-2.1, -1.72], [2.1, -1.72], [0, 1.98]], 0.42)
  const faceZ = plate('face', face, triangle, { border: 0.09 })
  for (const [x, y, a] of [[-1.12, 0.12, 1.055], [1.12, 0.12, -1.055], [0, -1.82, 0]]) {
    const clip = node(face, x, y, -0.02)
    clip.rotation.z = a
    plate('face', clip, roundedRect(0.62, 0.1, 0.04), { depth: 0.2, border: 0.04 })
  }
  const faceCanvas = makeCanvas(1000, 881)
  const faceMap = print('face', face, planarUV(new THREE.ShapeGeometry(triangle, 10)), faceCanvas, faceZ)
  const tag = makeCanvas(420, 170)
  drawTag(tag.getContext('2d'), 420, 170, { text: 'beep-boop', bg: palette.violet, fg: '#fff' })
  const tagNode = node(face, -0.62, 1.02, faceZ + 0.03)
  tagNode.rotation.set(0, -0.12, -0.42)
  print('face', tagNode, planarUV(new THREE.PlaneGeometry(1.3, 0.53)), tag, 0, { transparent: true })

  /* Left arm with the blue arrow */
  const left = node(root, 0, 1.92)
  left.rotation.y = 0.44
  pipe('pole', left, new THREE.LineCurve3(new THREE.Vector3(-0.3, 0, 0), new THREE.Vector3(-5.6, 0, 0)), 0.085, { segments: 2 })
  const socials = node(left, -3.3, 0, 0)
  for (const x of [-1.35, 1.15]) {
    pipe('pole', socials, new THREE.LineCurve3(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, -0.75, 0)), 0.06, { segments: 2 })
    const knot = node(socials, x, 0, 0)
    knot.rotation.z = Math.PI / 2
    outline('pole', knot, new THREE.CylinderGeometry(0.13 + OUTLINE, 0.13 + OUTLINE, 0.3 + OUTLINE * 2, 20))
    add('pole', knot, new THREE.CylinderGeometry(0.13, 0.13, 0.3, 20), { shade: 0.1 })
  }
  const arrow = node(socials, 0, -1.32, -0.06)
  const arrowShape = roundedPoly([[-2.2, 0], [-1.55, 0.66], [1.95, 0.66], [1.95, -0.66], [-1.55, -0.66]], 0.13)
  const arrowZ = plate('socials', arrow, arrowShape)
  const socialsCanvas = makeCanvas(1130, 360)
  const socialsMap = print('socials', arrow, planarUV(new THREE.ShapeGeometry(arrowShape, 8)), socialsCanvas, arrowZ)
  const sparkle = makeCanvas(256, 256)
  drawSparkles(sparkle.getContext('2d'), 256, 256)
  const sparkleNode = node(arrow, -1.42, -0.42, arrowZ + 0.03)
  print('socials', sparkleNode, new THREE.PlaneGeometry(0.95, 0.95), sparkle, 0, { transparent: true })

  /* Hexagon with the walking man + plate */
  const work = node(root, 0, -0.42, 0.62)
  const hex = roundedPoly([[-1.52, 0], [-0.8, 1.28], [0.8, 1.28], [1.52, 0], [0.8, -1.28], [-0.8, -1.28]], 0.16)
  const workZ = plate('work', work, hex)
  const workCanvas = makeCanvas(720, 606)
  const workMap = print('work', work, planarUV(new THREE.ShapeGeometry(hex, 8)), workCanvas, workZ)
  for (const [text, bg, fg, x, y, a, w] of [[':-)', '#20d9d2', palette.ink, -1.22, 0.38, 0.12, 0.72], ['ship it', palette.yellow, palette.ink, 1.12, -0.42, 0.62, 0.86]]) {
    const canvas = makeCanvas(300, 130)
    drawTag(canvas.getContext('2d'), 300, 130, { text, bg, fg })
    const n = node(work, x, y, workZ + 0.03)
    n.rotation.z = a
    print('work', n, new THREE.PlaneGeometry(w, w * 0.433), canvas, 0, { transparent: true })
  }
  const board = node(work, -0.08, -1.88, 0.02)
  board.rotation.z = 0.02
  const boardShape = roundedRect(3.15, 0.62, 0.05)
  const boardZ = plate('work', board, boardShape)
  const plateCanvas = makeCanvas(1000, 197)
  const plateMap = print('work', board, planarUV(new THREE.ShapeGeometry(boardShape, 4)), plateCanvas, boardZ)

  /* Right arm with the LED traffic light */
  const right = node(root)
  right.rotation.y = -0.3
  pipe('pole', right, pipePath([[0.3, 1.78, 0], [2.95, 1.78, 0], [2.95, 0.9, 0]], 0.5), 0.085)
  pipe('pole', right, pipePath([[2.95, -3.4, 0], [2.95, -4.35, 0], [0.3, -4.35, 0]], 0.5), 0.085)
  const cable = new THREE.CatmullRomCurve3([[2.42, -4.42, 0], [2.3, -4.95, 0.05], [1.5, -5.4, 0.1], [0.75, -5.25, 0.1], [0.42, -4.95, 0.1]].map(p => new THREE.Vector3(...p)))
  pipe('light', right, cable, 0.06, { color: palette.violet })
  parts.light.meshes.length = 0 // the cable should not stretch the traffic light's bounds

  const light = node(right, 2.95, -1.25, 0.1)
  const shell = roundedRect(1.95, 4.75, 0.3)
  plate('light', light, shell, { depth: 0.1, border: 0.14 })
  const front = node(light, -0.04, 0, 0.16)
  const lightZ = plate('light', front, shell, { depth: 0.32, border: 0.02, color: '#6a3cf0', shade: 0.2 })
  const housing = makeCanvas(420, 1023)
  drawHousing(housing.getContext('2d'), 420, 1023)
  print('light', front, planarUV(new THREE.ShapeGeometry(shell, 8)), housing, lightZ)

  const lamps = LAMPS.map((kind, i) => {
    const y = (1 - i) * 1.58
    const n = node(front, -0.02, y, lightZ)
    const dome = new THREE.SphereGeometry(0.68, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.5)
    const canvas = makeCanvas(340, 340)
    const map = print('light', n, planarUV(dome), canvas, 0, {}, { wireGeometry: new THREE.SphereGeometry(0.68, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.5) })
    const ring = new THREE.Shape()
    const [a, b] = [0.28, 3.95]
    ring.absarc(0, 0, 0.78, a, b, false)
    ring.absarc(0, 0, 0.735, b, a, true)
    plate('light', n, ring, { depth: 0.62, border: 0.012, shade: 0.06 })
    return { kind, map, canvas, node: n }
  })

  /* ── Painting ── */
  let text = texts
  let labelsStale = true
  const look = { x: 0, y: 0 }
  const ink = { slide: 0, bag: 1, dizzy: 0 }
  let nextBlink = 2.5
  let lastPaint = -1
  const paint = (canvas, map, draw) => { draw(canvas.getContext('2d'), canvas.width, canvas.height); map.needsUpdate = true }

  function repaint(t) {
    if (labelsStale) {
      paint(plateCanvas, plateMap, (c, w, h) => drawPlate(c, w, h, text.work))
      paint(socialsCanvas, socialsMap, (c, w, h) => drawSocials(c, w, h, { text: text.socials, slide: 0, time: 0 }))
      labelsStale = false
    }
    if (ink.slide > 0.002) paint(socialsCanvas, socialsMap, (c, w, h) => drawSocials(c, w, h, { text: text.socials, slide: ink.slide, time: t }))
    // LEDs and characters look right at "display" frame rates; no need to redraw 60 times a second.
    if (t - lastPaint < 1 / 24 && ink.bag === 1) return
    lastPaint = t
    if (t > nextBlink + 0.2) nextBlink = t + 1.8 + Math.random() * 3.5
    const blink = t > nextBlink ? Math.sin(((t - nextBlink) / 0.2) * Math.PI) : 0
    paint(faceCanvas, faceMap, (c, w, h) => drawFace(c, w, h, { lookX: look.x, lookY: look.y, blink, dizzy: ink.dizzy, time: t }))
    paint(workCanvas, workMap, (c, w, h) => drawWork(c, w, h, { phase: reduced ? 0.7 : t * (hovered === 'work' ? 7 : 4.2), bag: ink.bag }))
    for (const lamp of lamps) paint(lamp.canvas, lamp.map, (c, w) => drawLamp(c, w, lamp.kind, { time: t, active: hovered === lamp.kind }))
  }

  /* ── Layout ── */
  let targets = null // screen boxes of the intro, see aim()
  let W = 1
  let H = 1
  const stage = { from: [0, 0], to: [0, 0], scale: 1 }
  function resize() {
    W = holder.clientWidth || 1
    H = holder.clientHeight || 1
    targets = null
    renderer.setSize(W, H)
    camera.aspect = W / H
    const split = W > 860
    const area = split ? W * 0.52 : W * 1.12
    stage.scale = Math.min(1, area / UNITS_WIDE / (H / UNITS_TALL))
    stage.from = [W / 2, H / 2]
    stage.to = split ? [W * 0.765, H / 2] : [W * 0.56, H / 2]
  }
  const observer = new ResizeObserver(resize)
  observer.observe(holder)
  resize()

  /* ── Screen-space boxes ── */
  const point = new THREE.Vector3()
  const inverse = new THREE.Matrix4()
  const local = {}
  function measure() {
    root.updateWorldMatrix(true, true)
    inverse.copy(root.matrixWorld).invert()
    for (const [key, part] of Object.entries(parts)) {
      const box = new THREE.Box3()
      for (const mesh of part.meshes) {
        mesh.geometry.computeBoundingBox()
        box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld.clone().premultiply(inverse)))
      }
      local[key] = { matrix: root, box }
    }
    // Follow the swinging nodes, not only the root.
    for (const lamp of lamps) local[lamp.kind] = { matrix: lamp.node, box: new THREE.Box3(new THREE.Vector3(-0.82, -0.8, 0), new THREE.Vector3(0.72, 0.8, 0.3)) }
  }
  function project({ matrix, box }) {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
    for (let i = 0; i < 8; i++) {
      point.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
      point.applyMatrix4(matrix.matrixWorld).project(camera)
      const x = (point.x * 0.5 + 0.5) * W
      const y = (0.5 - point.y * 0.5) * H
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
  }
  measure()

  /* ── Animation loop ── */
  let hovered = null
  let pointer = [0, 0]
  const tilt = { x: 0, y: 0, zoom: 1 }
  const springs = { socials: [0, 0], face: [0, 0], work: [0, 0], light: [0, 0] }
  const groupOf = id => (LAMPS.includes(id) ? 'light' : id)
  let start = 0
  let previous = 0
  let phase = ''
  let launching = 0
  let raf = 0
  const setPhase = next => { if (phase !== next) { phase = next; onPhase?.(next) } }

  /** Where the boxes end up: measured in the pose the blueprint turns into. */
  function aim() {
    const { x, y, z } = root.rotation
    const zoom = camera.zoom
    root.rotation.set(-0.22, 0, 0)
    camera.zoom = stage.scale
    camera.setViewOffset(W, H, W / 2 - stage.from[0], H / 2 - stage.from[1], W, H)
    scene.updateMatrixWorld(true)
    targets = {}
    for (const key of Object.keys(BOXES)) {
      const r = project(local[key])
      targets[key] = { x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 }
    }
    root.rotation.set(x, y, z)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    scene.updateMatrixWorld(true)
  }

  function blueprintFrame(t, out) {
    if (!targets) aim()
    const dpr = renderer.getPixelRatio()
    for (const [key, { uniforms, wires }] of Object.entries(parts)) {
      const solid = clamp01((t - SNAP[key]) / SNAP_TIME)
      const drawing = solid < 1
      uniforms.uMode.value = drawing ? 1 : 0
      uniforms.uSolid.value = solid
      uniforms.uDraw.value = clamp01(t / 0.45)
      for (const wire of wires) wire.visible = drawing
      const plan = BOXES[key]
      if (!plan) continue
      const p = easeInOut(clamp01((t - plan.at) / plan.time))
      const goal = targets[key]
      const box = { x: goal.x, y: goal.y, w: goal.w * p, h: goal.h * p }
      uniforms.uRect.value.set(box.x * dpr, (H - box.y - box.h) * dpr, (box.x + box.w) * dpr, (H - box.y) * dpr)

      // The cursor flies in, drags the corner, and leaves.
      const arrive = easeOut(clamp01((t - plan.at + 1) / 0.85))
      const leave = clamp01((t - plan.at - plan.time - 0.12) / 0.7)
      const end = [goal.x + goal.w, goal.y + goal.h]
      const tip = leave > 0
        ? [0, 1].map(i => end[i] + ([W, H][i] * plan.to[i] - end[i]) * easeInOut(leave))
        : [0, 1].map(i => [W, H][i] * plan.from[i] * (1 - arrive) + [box.x + box.w, box.y + box.h][i] * arrive)
      out[key] = {
        ...box,
        show: p > 0 && t < SNAP.pole + 0.3,
        alpha: 1 - clamp01((t - SNAP.pole) / 0.25),
        cursor: { x: tip[0], y: tip[1], cross: arrive > 0.985 && leave === 0, scale: 1 + (1 - arrive) * 1.1, alpha: clamp01((t - plan.at + 1) / 0.2) * (1 - clamp01((leave - 0.45) / 0.5)) },
      }
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    if (!start) { start = now; previous = now }
    const dt = Math.min(0.05, (now - previous) / 1000)
    previous = now
    const t = (now - start) / 1000

    /* Intro */
    let spin = 0
    let move = 1
    let approach = 1
    const boxes = {}
    if (intro && t < MOVE + MOVE_TIME) {
      const turn = clamp01(t / TURN)
      move = easeInOut(clamp01((t - MOVE) / MOVE_TIME))
      spin = (1 - turn) ** 1.75 * -3.5 + move * Math.PI * 2
      approach = 0.8 + 0.2 * easeInOut(clamp01(t / (TURN + 0.2)))
      setPhase(t < MOVE + 0.22 ? 'build' : 'reveal')
    } else {
      setPhase('done')
      if (!intro && !reduced) spin = (1 - easeOut(clamp01(t / 1.1))) * -1.5
    }

    /* Camera and parallax */
    tilt.x = damp(tilt.x, pointer[0], 4, dt)
    tilt.y = damp(tilt.y, pointer[1], 4, dt)
    tilt.zoom = damp(tilt.zoom, hovered ? 1.035 : 1, 6, dt)
    const sway = reduced ? 0 : Math.sin(t * 0.8) * 0.006
    root.rotation.set(-0.22 + tilt.y * 0.05, spin + tilt.x * 0.13, -0.05 * move + sway)
    if (launching) {
      const p = clamp01((now - launching) / 420)
      ink.bag = 1 + easeInOut(p) * 3.6
      tilt.zoom = 1.035 + p * 0.09
    }
    camera.zoom = stage.scale * tilt.zoom * approach
    const cx = stage.from[0] + (stage.to[0] - stage.from[0]) * move
    camera.setViewOffset(W, H, W / 2 - cx, H / 2 - stage.to[1], W, H)

    /* Hover: a nudge on a spring, everything else fades to grey */
    const active = hovered && groupOf(hovered)
    for (const key of Object.keys(springs)) {
      const s = springs[key]
      s[1] += (-s[0] * 90 - s[1] * 6) * dt
      s[0] += s[1] * dt
    }
    socials.rotation.x = springs.socials[0]
    arrow.rotation.z = springs.socials[0] * 0.25
    face.rotation.z = springs.face[0]
    work.rotation.z = springs.work[0]
    if (intro) work.scale.setScalar(1 + Math.sin(clamp01((t - SNAP.work) / 0.4) * Math.PI) * 0.05)
    light.rotation.y = springs.light[0]
    for (const [key, part] of Object.entries(parts)) {
      part.uniforms.uGray.value = damp(part.uniforms.uGray.value, active && active !== key ? 1 : 0, 9, dt)
    }

    /* Ink state */
    ink.slide = clamp01(ink.slide + (hovered === 'socials' && !reduced ? dt : -dt) * 3.2)
    if (ink.slide === 0 && lastSlide > 0) labelsStale = true
    lastSlide = ink.slide
    ink.dizzy = damp(ink.dizzy, t < dizzyUntil ? 1 : 0, 9, dt)
    if (ink.dizzy < 0.02 && t > dizzyUntil) ink.dizzy = 0
    clock = t

    scene.updateMatrixWorld(true)
    const rects = {}
    for (const key of ['face', 'socials', 'work', ...LAMPS]) rects[key] = project(local[key])
    look.x = damp(look.x, gaze(rects.face, 0), 8, dt)
    look.y = damp(look.y, gaze(rects.face, 1), 8, dt)

    if (intro) blueprintFrame(t, boxes)

    repaint(t)
    renderer.render(scene, camera)
    onFrame?.(rects, boxes)
  }
  let lastSlide = 0
  let dizzyUntil = 0
  let clock = 0
  let cursor = null
  function gaze(rect, axis) {
    if (!cursor) return 0
    const d = axis ? cursor[1] - (rect.y + rect.h * 0.68) : cursor[0] - (rect.x + rect.w / 2)
    return Math.max(-1, Math.min(1, d / 260))
  }

  // Compile shaders and upload textures up front, so the first visible frame doesn't stutter.
  let dead = false
  const ready = document.fonts.load(`600 64px ${FONT}`, 'Ая').catch(() => {}).then(() => {
    if (dead) return
    repaint(0)
    scene.updateMatrixWorld(true)
    renderer.render(scene, camera)
    renderer.clear()
  })

  return {
    ready,
    play() { if (!dead && !raf) raf = requestAnimationFrame(frame) },
    hover(id) {
      if (id && id !== hovered && !reduced) {
        const key = groupOf(id)
        springs[key][1] += { socials: 1.9, face: 0.45, work: -0.5, light: 0.8 }[key]
      }
      hovered = id
    },
    /** Pointer position inside the stage, in pixels. */
    look(x, y) {
      cursor = [x, y]
      if (!reduced) pointer = [(x / W) * 2 - 1, (y / H) * 2 - 1]
    },
    setTexts(next) { text = next; labelsStale = true },
    dizzy() { dizzyUntil = clock + 2.6; springs.face[1] += 1.1 },
    launch() { launching = performance.now() },
    skip() {
      if (intro && start && (previous - start) / 1000 < MOVE) start = previous - MOVE * 1000
    },
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      disposeAll(scene, renderer)
    },
  }
}
