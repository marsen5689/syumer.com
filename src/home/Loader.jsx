import { useEffect, useRef } from 'react'
import { drawWalker } from '../scene/art'

/** The walking man paces while the 3D scene is loading; his head is the spinner. */
export default function Loader({ gone }) {
  const ref = useRef(null)
  useEffect(() => {
    if (gone) return
    const ctx = ref.current.getContext('2d')
    const color = getComputedStyle(ref.current).color
    let raf = 0
    const frame = now => {
      raf = requestAnimationFrame(frame)
      ctx.clearRect(0, 0, 160, 200)
      drawWalker(ctx, { x: 80, y: 104, size: 150, phase: now / 190, color, spinner: now / 900 })
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [gone])
  return <canvas ref={ref} className={`loader${gone ? ' gone' : ''}`} width="160" height="200" aria-hidden="true" />
}
