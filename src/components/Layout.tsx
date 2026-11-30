import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

const NAV = [
  { to: '/', label: 'Accueil' },
  { to: '/cours', label: 'Cours gratuits' },
  { to: '/tests', label: 'Tests & Examens' },
  { to: '/dashboard', label: 'Ma progression' },
  { to: '/auto-ecole', label: 'Auto Écoles' },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [location.pathname])

  return (
    <div className="min-h-screen bg-[#0f1b2d] text-slate-100 flex flex-col">
      {/* Bandeau d'annonce */}
      <div className="bg-amber-400 text-[#0f1b2d] text-center text-[11px] sm:text-xs font-bold py-1 px-3 tracking-wide">
        ⚠️ 24/30 = نجاح &nbsp;•&nbsp; Gratuit pour toute la Tunisie &nbsp;•&nbsp; <Link to="/coach" className="underline underline-offset-2">Parler avec Coach Amine →</Link>
      </div>

      <header className="sticky top-0 z-40 backdrop-blur bg-[#0f1b2d]/90 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="ELPERMIS — Accueil">
            <svg viewBox="0 0 100 100" className="w-9 h-9" aria-hidden>
              <circle cx="50" cy="50" r="46" fill="#fbbf24" stroke="#0f1b2d" strokeWidth="6" />
              <path d="M44 18 h12 v64 a8 8 0 0 1 -12 0 z" fill="#0f1b2d" opacity=".15" />
              <path d="M50 22 v14 M50 44 v14 M50 66 v12" stroke="#0f1b2d" strokeWidth="6" strokeLinecap="round" />
            </svg>
            <div className="leading-none">
              <span className="block text-2xl font-black tracking-tight text-white">EL<span className="text-amber-400">PERMIS</span></span>
              <span className="block text-[9px] uppercase tracking-[0.25em] text-teal-300">Code de la Route · تونس</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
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
              className="ml-2 px-4 py-2 rounded-lg bg-gradient-to-r from-teal-400 to-emerald-400 text-[#06241d] font-extrabold shadow-[0_0_18px_rgba(45,212,191,.35)] hover:shadow-[0_0_28px_rgba(45,212,191,.5)] transition-shadow"
            >
              🎙️ Coach IA
            </Link>
          </nav>

          <button
            className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
            onClick={() => setOpen(o => !o)}
            aria-label="Menu" aria-expanded={open}
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <><path d="M4 7h16M4 12h16M4 17h16" /></>}
            </svg>
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-white/10 bg-[#0f1b2d]/97 backdrop-blur px-4 py-3">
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
              🎙️ Parler avec Coach Amine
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
            <p className="mt-2 text-slate-400 leading-relaxed">
              La plateforme gratuite de préparation au Code de la Route en Tunisie : cours, 15 séries d'examen
              de 30 questions, annuaire des auto-écoles — et Coach Amine, votre coach IA personnel.
            </p>
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-xs tracking-widest">Liens rapides</div>
            <ul className="mt-2 space-y-1.5 text-slate-400">
              <li><Link to="/cours" className="hover:text-amber-300">Cours gratuits</Link></li>
              <li><Link to="/tests" className="hover:text-amber-300">Tests & examens</Link></li>
              <li><Link to="/coach" className="hover:text-amber-300">Coach IA</Link></li>
              <li><Link to="/auto-ecole" className="hover:text-amber-300">Trouver une auto-école</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-xs tracking-widest">Communauté</div>
            <a href="https://www.facebook.com/211053108913287" target="_blank" rel="noreferrer"
               className="mt-2 inline-flex items-center gap-2 text-slate-400 hover:text-amber-300">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5H16V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2V11H7v3h2.2v7h4.3z"/></svg>
              ELPERMIS — 10K followers
            </a>
            <p className="mt-3 text-xs text-slate-500">© {new Date().getFullYear()} ELPERMIS. Contenu éducatif gratuit. Les questions sont des rédactions originales inspirées du programme tunisien.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
