import { useEffect, useRef } from 'react'

/** Blue "text box" handles at both ends of the current text selection. */
export default function SelectionHandles() {
  const start = useRef(null)
  const end = useRef(null)

  useEffect(() => {
    const place = () => {
      const selection = getSelection()
      const inside = selection.rangeCount && !selection.isCollapsed && document.getElementById('main')?.contains(selection.anchorNode)
      const rects = inside ? [...selection.getRangeAt(0).getClientRects()].filter(r => r.width > 0) : []
      const ends = [[start.current, rects[0], 'left'], [end.current, rects.at(-1), 'right']]
      for (const [el, rect, side] of ends) {
        el.hidden = !rect
        if (!rect) continue
        el.style.transform = `translate(${rect[side] - 1}px, ${rect.top}px)`
        el.style.height = `${rect.height}px`
      }
    }
    document.addEventListener('selectionchange', place)
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      document.removeEventListener('selectionchange', place)
      window.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
    }
  }, [])

  return (
    <>
      <i ref={start} className="sel-handle" hidden aria-hidden="true" />
      <i ref={end} className="sel-handle end" hidden aria-hidden="true" />
    </>
  )
}
