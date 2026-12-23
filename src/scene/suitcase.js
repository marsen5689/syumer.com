import { THREE, damp, disposeAll, makeRenderer, material, partUniforms, pipePath, roundedPoly, roundedRect } from './kit'

/** The walking man's briefcase, grown up: the "back" button of the projects page. */
export function createSuitcase({ holder, reduced }) {
  const renderer = makeRenderer(holder)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 40)
  camera.position.z = 11
  const box = new THREE.Group()
  scene.add(box)
  const part = partUniforms()
  const D = 1.05

  const slab = (shape, depth, color, bevel = 0.1) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 })
    g.translate(0, 0, -(depth - bevel * 2) / 2)
    const mesh = new THREE.Mesh(g, material(part, { color, shade: 0.1 }))
    box.add(mesh)
    return mesh
  }
  slab(roundedRect(3, 2.1, 0.5), D, '#dedee1')
  for (const x of [-0.68, 0.68]) slab(roundedRect(0.24, 2.12, 0.02), D + 0.04, '#bfbfc5', 0.06).position.x = x
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const leaf = roundedPoly([[0, 0], [0.42, 0.06], [0.5, 0.5], [0.06, 0.42]], 0.2)
    const mesh = slab(leaf, D + 0.03, '#bfbfc5', 0.02)
    mesh.position.set(sx * 1.0, sy * 0.58, 0)
    mesh.scale.set(sx, sy, 1)
    mesh.material.side = THREE.DoubleSide
  }
  const handle = new THREE.TubeGeometry(pipePath([[-0.62, 1.1, 0], [-0.62, 1.72, 0], [0.62, 1.72, 0], [0.62, 1.1, 0]], 0.34), 60, 0.12, 14)
  box.add(new THREE.Mesh(handle, material(part, { color: '#d2d2d7', shade: 0.1 })))
  box.position.y = -0.22

  let raf = 0
  let previous = 0
  let turn = reduced ? 0 : -3.6 // enters mid-spin
  let target = 0
  let pointer = [0, 0]
  const ease = [0, 0]
  const resize = () => {
    const w = holder.clientWidth || 1
    const h = holder.clientHeight || 1
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.zoom = Math.min(1, w / h / 0.98)
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(holder)
  resize()

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - (previous || now)) / 1000)
    previous = now
    turn = damp(turn, target, 3.2, dt)
    ease[0] = damp(ease[0], pointer[0], 4, dt)
    ease[1] = damp(ease[1], pointer[1], 4, dt)
    box.rotation.set(0.1 + ease[1] * 0.14, turn + ease[0] * 0.3 - 0.12, (reduced ? 0 : Math.sin(now / 900) * 0.02) + 0.03)
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)

  return {
    spin() { if (!reduced) target += Math.PI * 2 },
    look(x, y) { if (!reduced) pointer = [x, y] },
    dispose() { cancelAnimationFrame(raf); observer.disconnect(); disposeAll(scene, renderer) },
  }
}
