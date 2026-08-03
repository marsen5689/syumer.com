import { useEffect, useRef } from 'react'
// The "light" build drops the After Effects expression interpreter — the only
// thing in lottie that needs eval. None of the packs use expressions.
import lottie from 'lottie-web/build/player/lottie_light'

/**
 * Minimal wrapper around lottie-web. Loaded lazily, so importing this module
 * is what pulls the player runtime into its own chunk.
 */
export default function LottiePlayer({ src, className }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const animation = lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: src,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
    })

    return () => animation.destroy()
  }, [src])

  return <div ref={containerRef} className={className} aria-hidden="true" />
}
