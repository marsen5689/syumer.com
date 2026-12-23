import { useEffect, useMemo, useRef, useState } from 'react'
import { createSuitcase } from '../scene/suitcase'
import Rail from './Rail'
import { getRows } from './slides'

export default function Work({ lang, t, dark, reduced, onBack, onOpen }) {
  const ru = lang === 'ru'
  const rows = useMemo(() => getRows(lang, t), [lang, t])
  const [current, setCurrent] = useState(rows[0].id)
  const caseHolder = useRef(null)
  const suitcase = useRef(null)

  useEffect(() => {
    try {
      suitcase.current = createSuitcase({ holder: caseHolder.current, reduced })
    } catch (error) {
      console.warn('WebGL is unavailable, no suitcase.', error)
    }
    const move = e => suitcase.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      suitcase.current?.dispose()
      suitcase.current = null
    }
  }, [reduced])

  // Scroll-spy for the index.
  useEffect(() => {
    let raf = 0
    const spy = () => {
      raf = 0
      const line = innerHeight * 0.42
      const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      let id = rows[0].id
      for (const row of rows) if (document.getElementById(row.id)?.getBoundingClientRect().top < line) id = row.id
      setCurrent(bottom ? rows.at(-1).id : id)
    }
    const onScroll = () => { raf ||= requestAnimationFrame(spy) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [rows])

  return (
    <main className="work" id="main">
      <div className="work-main">
        <header className="work-head">
          <button type="button" className="back" onClick={onBack} aria-label={ru ? 'Назад на главную' : 'Back to home'}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M9.8 3.5 5.3 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <h1 className="lines"><span><span>{ru ? 'Проекты и работы.' : 'Projects & Work.'}</span></span></h1>
        </header>
        {rows.map((row, i) => (
          <section key={row.id} id={row.id} className="work-row" aria-labelledby={`${row.id}-title`} style={{ '--i': i }}>
            <div className="work-caption">
              <h2 id={`${row.id}-title`}>{row.name}</h2>
              <p>{row.sub}</p>
              {row.detail && <button type="button" onClick={() => onOpen(row.detail)} aria-haspopup="dialog">{t.open_details}</button>}
            </div>
            <Rail row={row} lang={lang} dark={dark} reduced={reduced} delay={i < 3 ? 120 + i * 110 : 0} onOpen={onOpen} />
          </section>
        ))}
      </div>
      <aside className="work-side">
        <button type="button" className="suitcase" onClick={onBack} onPointerEnter={() => suitcase.current?.spin()} data-tip={ru ? 'Назад' : 'Back'} aria-label={ru ? 'Назад на главную' : 'Back to home'}>
          <span ref={caseHolder} />
        </button>
        <nav className="index" aria-label={ru ? 'Список проектов' : 'Project index'}>
          {rows.map((row, i) => (
            <a key={row.id} href={`#${row.id}`} style={{ '--i': i }} aria-current={current === row.id ? 'true' : undefined}
              onClick={e => { e.preventDefault(); document.getElementById(row.id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) }}>
              <span>{row.name}</span><span>{row.slides.length}</span>
            </a>
          ))}
        </nav>
      </aside>
    </main>
  )
}
