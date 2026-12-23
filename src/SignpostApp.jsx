import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { seo, translations } from './data/siteContent'
import usePrefs from './lib/usePrefs'
import useReducedMotion from './lib/useReducedMotion'
import Detail from './components/Detail'
import SelectionHandles from './components/SelectionHandles'
import Home from './home/Home'
import './styles.css'
import './signpost.css'

const Work = lazy(() => import('./work/Work'))

const readRoute = () => (location.hash === '#projects' ? 'work' : 'home')

export default function SignpostApp() {
  const prefs = usePrefs()
  const { lang, theme } = prefs
  const reduced = useReducedMotion()
  const [route, setRoute] = useState(readRoute)
  const [active, setActive] = useState(null)
  const t = translations[lang]

  useEffect(() => {
    document.title = seo[lang].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo[lang].description)
  }, [lang])

  // Two views, one page: "#projects" is a real history entry, so Back works as expected.
  useEffect(() => {
    const sync = () => { setRoute(readRoute()); setActive(null) }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const go = useCallback(next => {
    history.pushState(null, '', next === 'work' ? '#projects' : location.pathname)
    setRoute(next)
  }, [])
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }) }, [route])

  return (
    <>
      <a className="skip-link" href="#main" onClick={e => { e.preventDefault(); document.querySelector('#main a, #main button')?.focus() }}>{lang === 'ru' ? 'К содержимому' : 'Skip to content'}</a>
      {route === 'work' ? (
        <Suspense fallback={null}>
          <Work lang={lang} t={t} dark={theme === 'dark'} reduced={reduced} onBack={() => go('home')} onOpen={setActive} />
        </Suspense>
      ) : <Home {...prefs} reduced={reduced} onWork={() => go('work')} />}
      <SelectionHandles />
      {active && <Detail item={active} lang={lang} t={t} close={() => setActive(null)} />}
    </>
  )
}
