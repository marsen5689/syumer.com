import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { stickerBot as d } from './data/stickerBot'
import { profile } from './data/siteContent'
import usePrefs from './lib/usePrefs'
import { external } from './lib/external'
import { Arrow, CheckIcon, Segmented } from './components/ui'
import { StickerDemo } from './components/demos'
import './styles.css'
import './sticker.css'

// Loaded lazily so the Lottie runtime stays out of the page's main bundle.
const LottiePlayer = lazy(() => import('./LottiePlayer'))

const featureColors =['#0a84ff', '#34c759', '#ff9500', '#7c5cff', '#ff3b30', '#32ade6', '#ff6a2b', '#1c1c1e']

function SunMoon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 3a7 7 0 0 0 0 14z" fill="currentColor" />
    </svg>
  )
}

export default function StickerPage() {
  const { lang, setLang, theme, setTheme } = usePrefs()
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  const c = d[lang]
  const ru = lang === 'ru'

  useEffect(() => {
    document.title = c.seo.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', c.seo.description)
  }, [c])

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copyCurl() {
    try {
      await navigator.clipboard.writeText(d.curl)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2200)
    } catch { /* Clipboard may be unavailable; the snippet is still selectable. */ }
  }

  return (
    <>
      <a className="skip-link" href="#main">{ru ? 'К содержимому' : 'Skip to content'}</a>

      <header className="site-header">
        <a className="wordmark" href="/">← marsen<span>/</span>syumer.com</a>
        <div className="header-tools">
          <Segmented small label={ru ? 'Язык' : 'Language'} value={lang} onChange={setLang} options={[{ id: 'ru', label: 'RU' }, { id: 'en', label: 'EN' }]} />
          <button className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={ru ? 'Переключить тему' : 'Toggle theme'}><SunMoon /></button>
          <a className="header-contact" href={d.links.bot} {...external}>{c.ui.openShort} <Arrow /></a>
        </div>
      </header>

      <main className="page" id="main">
        {/* ───────── Hero ───────── */}
        <section className="bento" aria-label={d.name}>
          <article className="card hero-card sticker-hero s7">
            <div className="hero-top">
              <span className="logo"><img src={d.icon} alt="" /></span>
              <span className="pill">{c.hero.eyebrow} · {d.handle}</span>
            </div>
            <div>
              <h1>{d.name}</h1>
              <p className="tagline">{c.hero.tagline}</p>
              <p className="hero-description">{c.hero.text}</p>
            </div>
            <div className="hero-actions">
              <a className="button primary" href={d.links.bot} {...external}>{c.ui.open} <Arrow /></a>
              <a className="button ghost" href="#api">{c.ui.apiCta} <span aria-hidden="true">↓</span></a>
            </div>
          </article>
          <article className="card demo-card s5"><StickerDemo ru={ru} /></article>
        </section>

        {/* ───────── Features ───────── */}
        <section className="section" aria-labelledby="features-heading">
          <div className="section-heading"><h2 id="features-heading">{c.featuresTitle}</h2></div>
          <div className="feature-grid">
            {c.features.map((f, i) => (
              <article className="card feature-card" key={f.title}>
                <span className="feat-icon" style={{ '--c': featureColors[i % featureColors.length] }} aria-hidden="true">{f.icon}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ───────── How it works + commands ───────── */}
        <section className="section bento" aria-labelledby="how-heading">
          <article className="card how-card s7">
            <h2 id="how-heading">{c.howTitle}</h2>
            <ol className="steps">
              {c.steps.map((s, i) => <li key={s}><span className="step-num">{i + 1}</span><p>{s}</p></li>)}
            </ol>
            <p className="note">{c.howNote}</p>
          </article>
          <article className="card commands-card s5">
            <h2>{c.commandsTitle}</h2>
            <dl className="commands">
              {d.commands.map(cmd => (
                <div key={cmd.cmd}><dt><code>{cmd.cmd}</code></dt><dd>{cmd[lang]}</dd></div>
              ))}
            </dl>
          </article>
        </section>

        {/* ───────── Pricing ───────── */}
        <section className="section" aria-labelledby="pricing-heading">
          <div className="section-heading"><h2 id="pricing-heading">{c.pricingTitle}</h2></div>
          <div className="bento">
            <article className="card price-card s5">
              <span className="price-big">
                5
                <span className="price-star" aria-hidden="true">
                  <Suspense fallback={<span className="price-star-fallback">★</span>}>
                    <LottiePlayer src={d.starLottie} className="star-lottie" />
                  </Suspense>
                </span>
                <span className="sr-only">Stars</span>
              </span>
              <h3>{c.requests.title}</h3>
              <p>{c.requests.text}</p>
              <p className="price-extra">{c.requests.extra}</p>
            </article>
            <article className="card watch-card s7">
              <h3>{c.watchCard.title}</h3>
              <p>{c.watchCard.text}</p>
              <div className="table-wrap">
                <table>
                  <thead><tr><th scope="col">{c.watchCard.colInterval}</th><th scope="col">{c.watchCard.colPrice}</th></tr></thead>
                  <tbody>
                    {d.watch.map(w => <tr key={w.price}><td>{w[lang]}</td><td><b>{w.price}</b> {c.watchCard.stars}</td></tr>)}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </section>

        {/* ───────── API ───────── */}
        <section className="section" id="api" aria-labelledby="api-heading">
          <div className="section-heading"><h2 id="api-heading">{c.apiTitle}</h2></div>
          <div className="bento">
            <article className="card api-card s7">
              <p className="api-intro">{c.apiIntro}</p>
              <div className="code-block">
                <div className="code-head"><span>bash</span><button type="button" onClick={copyCurl}>{copied ? c.ui.copied : c.ui.copy}</button></div>
                <pre><code>{d.curl}</code></pre>
              </div>
              <div className="table-wrap">
                <table className="api-table">
                  <thead><tr><th scope="col">{c.apiColMethod}</th><th scope="col">{c.apiColPath}</th><th scope="col">{c.apiColDesc}</th></tr></thead>
                  <tbody>
                    {d.api.map(r => (
                      <tr key={r.method + r.path}>
                        <td><span className={`method ${r.method.toLowerCase()}`}>{r.method}</span></td>
                        <td><code>{r.path}</code></td>
                        <td>{r[lang]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
            <article className="card docs-card s5">
              <div className="eyebrow">{c.apiDocs}</div>
              {[
                { name: 'Swagger UI', href: d.links.swagger, sub: '/docs' },
                { name: 'ReDoc', href: d.links.redoc, sub: '/redoc' },
                { name: 'OpenAPI', href: d.links.openapi, sub: '/openapi.json' },
              ].map(l => (
                <a key={l.href} href={l.href} {...external}><div><b>{l.name}</b><span>api.syumer.com{l.sub}</span></div><span className="round-arrow"><Arrow /></span></a>
              ))}
              <p>{c.apiDocsNote}</p>
              <p>{c.apiLimit}</p>
              <a className="button primary" href={profile.telegram} {...external}>{c.apiKeyCta} <Arrow /></a>
            </article>
          </div>
        </section>

        {/* ───────── Under the hood ───────── */}
        <section className="section" aria-labelledby="stack-heading">
          <article className="card stack-line">
            <h2 id="stack-heading">{c.stackTitle}</h2>
            <div className="tags">{d.stack.map(s => <span key={s}>{s}</span>)}</div>
            <p>{c.stackNote}</p>
          </article>
        </section>

        {/* ───────── FAQ ───────── */}
        <section className="section" aria-labelledby="faq-heading">
          <div className="section-heading"><h2 id="faq-heading">{c.faqTitle}</h2></div>
          <div className="card faq">
            {c.faq.map(item => (
              <details key={item.q}>
                <summary>{item.q}<span className="faq-mark" aria-hidden="true"><CheckIcon /></span></summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a href={d.links.terms} {...external}>{c.ui.terms} ↗</a>
        <a href="#main">{c.ui.top} ↑</a>
        <span>© {new Date().getFullYear()} syumer.com</span>
      </footer>
    </>
  )
}
