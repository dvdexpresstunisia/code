import { useState, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLang } from '../lib/i18n'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { t, lang, setLang } = useLang()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [location.pathname])

  const NAV = [
    { to: '/', label: t('nav.home') },
    { to: '/cours', label: t('nav.cours') },
    { to: '/tests', label: t('nav.tests') },
    { to: '/dashboard', label: t('nav.dashboard') },
    { to: '/auto-ecole', label: t('nav.autoEcole') },
  ]

  return (
    <div className="min-h-screen bg-[#0f1b2d] text-slate-100 flex flex-col">
      {/* Bandeau */}
      <div className="bg-amber-400 text-[#0f1b2d] text-center text-[11px] sm:text-xs font-bold py-1 px-3 tracking-wide">
        {t('banner.text')} <Link to="/coach" className="underline underline-offset-2">{t('banner.cta')}</Link>
      </div>

      <header className="sticky top-0 z-40 backdrop-blur bg-[#0f1b2d]/90 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="ELPERMIS">
            <svg viewBox="0 0 100 100" className="w-9 h-9" aria-hidden>
              <circle cx="50" cy="50" r="46" fill="#fbbf24" stroke="#0f1b2d" strokeWidth="6" />
              <path d="M44 18 h12 v64 a8 8 0 0 1 -12 0 z" fill="#0f1b2d" opacity=".15" />
              <path d="M50 22 v14 M50 44 v14 M50 66 v12" stroke="#0f1b2d" strokeWidth="6" strokeLinecap="round" />
            </svg>
            <div className="leading-none">
              <span className="block text-2xl font-black tracking-tight text-white">EL<span className="text-amber-400">PERMIS</span></span>
              <span className="block text-[9px] uppercase tracking-[0.22em] text-teal-300">Code de la Route · كود السياقة</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold">
            {NAV.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg transition-colors ${isActive ? 'text-[#0f1b2d] bg-amber-400' : 'text-slate-200 hover:text-amber-300 hover:bg-white/5'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/coach"
              className="mx-1 px-4 py-2 rounded-lg bg-gradient-to-r from-teal-400 to-emerald-400 text-[#06241d] font-extrabold shadow-[0_0_18px_rgba(45,212,191,.35)] hover:shadow-[0_0_28px_rgba(45,212,191,.5)] transition-shadow whitespace-nowrap"
            >
              {t('nav.coach')}
            </Link>
            {/* Bascule FR ⇄ AR */}
            <div className="flex rounded-lg overflow-hidden border border-white/20 text-[11px] font-black" role="group" aria-label="Langue / اللغة">
              {(['fr', 'ar'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`px-3 py-2 transition-colors ${lang === l ? 'bg-amber-400 text-[#0f1b2d]' : 'text-slate-300 hover:bg-white/5'}`}
                >
                  {l === 'fr' ? 'FR' : 'عربي'}
                </button>
              ))}
            </div>
          </nav>

          {/* Mobile : bascule + burger */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="flex rounded-lg overflow-hidden border border-white/20 text-[11px] font-black" role="group" aria-label="Langue / اللغة">
              {(['fr', 'ar'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`px-2.5 py-1.5 transition-colors ${lang === l ? 'bg-amber-400 text-[#0f1b2d]' : 'text-slate-300'}`}
                >
                  {l === 'fr' ? 'FR' : 'عربي'}
                </button>
              ))}
            </div>
            <button
              className="p-2 rounded-lg text-slate-200 hover:bg-white/10"
              onClick={() => setOpen(o => !o)}
              aria-label="Menu" aria-expanded={open}
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <><path d="M4 7h16M4 12h16M4 17h16" /></>}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-white/10 bg-[#0f1b2d]/95 backdrop-blur px-4 py-3">
            {NAV.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg font-semibold ${isActive ? 'text-amber-400 bg-white/5' : 'text-slate-100'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/coach" className="block mt-2 px-3 py-2.5 rounded-lg bg-teal-400 text-[#06241d] font-extrabold text-center">
              {t('nav.coach')}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 bg-[#0b1524]">
        <div className="max-w-7xl mx-auto px-4 py-8 grid gap-6 sm:grid-cols-3 text-sm">
          <div>
            <div className="font-black text-lg text-white">EL<span className="text-amber-400">PERMIS</span></div>
            <p className="mt-2 text-slate-400 leading-relaxed">{t('footer.tagline')}</p>
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-xs tracking-widest">{t('footer.quickTitle')}</div>
            <ul className="mt-2 space-y-1.5 text-slate-400">
              <li><Link to="/cours" className="hover:text-amber-300">{t('nav.cours')}</Link></li>
              <li><Link to="/tests" className="hover:text-amber-300">{t('nav.tests')}</Link></li>
              <li><Link to="/coach" className="hover:text-amber-300">{t('nav.coach')}</Link></li>
              <li><Link to="/auto-ecole" className="hover:text-amber-300">{t('nav.autoEcole')}</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-xs tracking-widest">{t('footer.communityTitle')}</div>
            <a href="https://www.facebook.com/211053108913287" target="_blank" rel="noreferrer"
               className="mt-2 inline-flex items-center gap-2 text-slate-400 hover:text-amber-300">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5H16V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2V11H7v3h2.2v7h4.3z"/></svg>
              {t('footer.followers')}
            </a>
            <p className="mt-3 text-xs text-slate-500">© {new Date().getFullYear()} ELPERMIS. {t('footer.rights')}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
