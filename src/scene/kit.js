import * as THREE from 'three'

// Colours are authored in sRGB and written straight to the screen: no lighting model, no conversions.
THREE.ColorManagement.enabled = false

export { THREE }

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform sampler2D uMap;
  uniform float uHasMap, uShade, uWire, uAlpha, uGhost;
  uniform float uGray, uMode, uSolid, uDraw;
  uniform vec3 uPaper;
  uniform vec4 uRect;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    // Intro: inside the selection box a part is finished; outside it is a blueprint, i.e. lines over
    // paper-coloured bodies that hide whatever is behind them. uSolid then fades in the rest.
    bool inside = all(greaterThan(gl_FragCoord.xy, uRect.xy)) && all(lessThan(gl_FragCoord.xy, uRect.zw));
    bool blueprint = uMode > 0.5 && !inside;
    if (uWire > 0.5 && !blueprint) discard;
    if (uWire < 0.5 && blueprint && uGhost < 0.5 && uSolid < 0.01) discard;

    vec4 c = uHasMap > 0.5 ? texture2D(uMap, vUv) : vec4(uColor, 1.0);
    if (c.a < 0.01) discard;
    c.rgb /= c.a;
    float light = dot(normalize(vNormal), normalize(vec3(-0.45, 0.5, 0.75)));
    c.rgb *= 1.0 - uShade * (1.0 - smoothstep(0.12, 0.4, light));
    float g = mix(0.56, 1.0, dot(c.rgb, vec3(0.3, 0.59, 0.11)));
    c.rgb = mix(c.rgb, vec3(g, g, g * 1.006), uGray);
    if (blueprint && uWire < 0.5) c.rgb = mix(uGhost > 1.5 ? mix(uPaper, vec3(0.35, 0.77, 0.94), 0.38 * uDraw) : uPaper, c.rgb, uSolid);
    c.a *= uWire > 0.5 ? uDraw * (1.0 - uSolid) : uAlpha;
    gl_FragColor = vec4(c.rgb * c.a, c.a);
  }
`

/** Uniforms shared by every material of one part, so the whole part greys out or reveals at once. */
export const partUniforms = (paper = new THREE.Color('#ffffff')) => ({
  uGray: { value: 0 }, uMode: { value: 0 }, uSolid: { value: 0 }, uDraw: { value: 0 }, uRect: { value: new THREE.Vector4() }, uPaper: { value: paper },
})

export function material(part, { color = '#ffffff', map = null, shade = 0, side = THREE.FrontSide, wire = false, ghost = 0, transparent = false } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side,
    transparent: transparent || wire,
    polygonOffset: ghost > 0, // keeps blueprint lines in front of the surface they sit on
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
    premultipliedAlpha: true,
    uniforms: {
      ...part,
      uColor: { value: new THREE.Color(color) },
      uMap: { value: map },
      uHasMap: { value: map ? 1 : 0 },
      uShade: { value: shade },
      uWire: { value: wire ? 1 : 0 },
      uAlpha: { value: 1 },
      uGhost: { value: ghost },
    },
  })
}

export function canvasTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.NoColorSpace
  t.premultiplyAlpha = true
  t.anisotropy = 8
  return t
}

export function roundedPoly(points, radius) {
  const shape = new THREE.Shape()
  const n = points.length
  points.forEach(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n]
    const [nx, ny] = points[(i + 1) % n]
    const a = Math.hypot(px - x, py - y)
    const b = Math.hypot(nx - x, ny - y)
    const r = Math.min(radius, a / 2, b / 2)
    const from = [x + ((px - x) / a) * r, y + ((py - y) / a) * r]
    const to = [x + ((nx - x) / b) * r, y + ((ny - y) / b) * r]
    if (i) shape.lineTo(...from)
    else shape.moveTo(...from)
    shape.quadraticCurveTo(x, y, ...to)
  })
  shape.closePath()
  return shape
}

export const roundedRect = (w, h, r) => roundedPoly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r)

/** Stretch UVs over the geometry's XY bounds, so a canvas maps onto any flat or domed face. */
export function planarUV(geometry) {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  const p = geometry.attributes.position
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - min.x) / (max.x - min.x)
    uv[i * 2 + 1] = (p.getY(i) - min.y) / (max.y - min.y)
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return geometry
}

/** A polyline with rounded corners, for bending pipes. */
export function pipePath(points, radius) {
  const v = points.map(p => new THREE.Vector3(...p))
  const path = new THREE.CurvePath()
  let last = v[0]
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(radius))
    const b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(radius))
    path.add(new THREE.LineCurve3(last, a))
    path.add(new THREE.QuadraticBezierCurve3(a, v[i], b))
    last = b
  }
  path.add(new THREE.LineCurve3(last, v.at(-1)))
  return path
}

export function makeRenderer(holder) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  holder.appendChild(renderer.domElement)
  return renderer
}

export function disposeAll(scene, renderer) {
  scene.traverse(o => {
    o.geometry?.dispose()
    if (o.material) {
      o.material.uniforms?.uMap?.value?.dispose()
      o.material.dispose()
    }
  })
  renderer.dispose()
  renderer.forceContextLoss()
  renderer.domElement.remove()
}

export const clamp01 = v => Math.min(1, Math.max(0, v))
export const easeOut = t => 1 - (1 - t) ** 3
export const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt))
