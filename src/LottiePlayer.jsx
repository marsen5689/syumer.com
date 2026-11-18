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

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const animation = lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: !motionPreference.matches,
      path: src,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
    })

    const updateMotion = () => {
      if (motionPreference.matches) animation.goToAndStop(0, true)
      else animation.play()
    }
    motionPreference.addEventListener('change', updateMotion)
    return () => {
      motionPreference.removeEventListener('change', updateMotion)
      animation.destroy()
    }
  }, [src])

  return <div ref={containerRef} className={className} aria-hidden="true" />
}
