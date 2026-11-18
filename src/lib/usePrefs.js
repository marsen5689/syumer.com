import { useEffect, useState } from 'react'

/**
 * Language + theme preferences shared by every page of the site.
 * Persisted in localStorage and mirrored onto <html lang / data-theme>.
 */
export default function usePrefs() {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('marsen_lang') === 'en' ? 'en' : 'ru' } catch { return 'ru' }
  })
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('marsen_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    } catch { return 'light' }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('marsen_lang', lang); localStorage.setItem('marsen_theme', theme) } catch { /* Optional storage. */ }
  }, [lang, theme])

  return { lang, setLang, theme, setTheme }
}
