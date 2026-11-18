import { useEffect, useRef } from 'react'
import { external } from '../lib/external'
import { Arrow } from './ui'

/** Modal with project or concept details, built on the native <dialog>. */
export default function Detail({ item, lang, t, close }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
      dialog.close()
    }
  }, [])

  const info = item[lang]
  const isConcept = Boolean(item.type)

  return (
    <dialog ref={ref} className="detail-dialog" onCancel={close} onClick={e => { if (e.target === e.currentTarget) close() }} aria-labelledby="detail-title">
      <div className="dialog-content">
        <button className="close-button" onClick={close} aria-label={t.sheet_close}>×</button>
        {isConcept ? (
          <>
            <div className="eyebrow">{t.concepts_lab}</div>
            <h2 id="detail-title">{item.title}</h2>
            {item.type === 'video'
              ? <video src={item.src} controls autoPlay playsInline />
              : <img className="full-media" src={item.src} alt={item.title} />}
            <p>{info.description}</p>
            {item.bot && <a className="button primary" href={item.bot.href} {...external}>{item.bot.handle} <Arrow /></a>}
          </>
        ) : (
          <>
            <img className="dialog-icon" src={item.icon} alt="" />
            <div className="eyebrow">{info.tag}</div>
            <h2 id="detail-title">{item.name}</h2>
            <p className="dialog-intro">{info.sub}</p>
            <p>{info.desc}</p>
            <h3>{t.sheet_features}</h3>
            <ul className="features">{info.features.map(f => <li key={f}>{f}</li>)}</ul>
            <h3>{t.sheet_stack}</h3>
            <div className="tags">{item.stack.map(s => <span key={s}>{s}</span>)}</div>
            <div className="dialog-links hero-actions">
              {item.links.filter(l => l.href).map(l => (
                <a key={l.href} className={`button ${l.secondary ? 'ghost' : 'primary'}`} href={l.href} {...(l.internal ? {} : external)}>
                  {lang === 'ru' ? (l.labelRu || 'Открыть в Telegram') : l.label} <Arrow />
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
