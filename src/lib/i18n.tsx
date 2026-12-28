// ─────────────────────────────────────────────────────────────
// Contexte de langue FR ⇄ AR — persistance localStorage + <html dir>
// ─────────────────────────────────────────────────────────────
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { STR, type Lang, type StrKey } from '../i18n/strings'

interface LanguageCtx {
  lang: Lang
  dir: 'ltr' | 'rtl'
  setLang: (l: Lang) => void
  toggleLang: () => void
  t: (key: StrKey) => string
}

const Ctx = createContext<LanguageCtx>({
  lang: 'fr',
  dir: 'ltr',
  setLang: () => undefined,
  toggleLang: () => undefined,
  t: k => STR[k].fr,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try { return (localStorage.getItem('elpermis-lang') as Lang) || 'fr' } catch { return 'fr' }
  })
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    try { localStorage.setItem('elpermis-lang', lang) } catch { /* quota */ }
    document.documentElement.lang = lang
    document.documentElement.dir = dir
  }, [lang, dir])

  const t = (key: StrKey) => STR[key][lang]

  return (
    <Ctx.Provider value={{ lang, dir, setLang, toggleLang: () => setLang(l => (l === 'fr' ? 'ar' : 'fr')), t }}>
      {children}
    </Ctx.Provider>
  )
}

export function useLang() {
  return useContext(Ctx)
}
