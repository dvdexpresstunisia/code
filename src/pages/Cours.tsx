import { Link } from 'react-router-dom'
import { COURSES } from '../data/courses'
import { themeById } from '../data/themes'
import ThemeIcon from '../components/ThemeIcon'
import { useLang } from '../lib/i18n'

export default function Cours() {
  const { t, lang } = useLang()

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <header className="text-center">
        <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-teal-300">{t('cours.kicker')}</div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-black text-white">{t('cours.title1')} <span className="text-amber-400">{t('cours.title2')}</span></h1>
        <p className="mt-2 text-slate-400 max-w-2xl mx-auto">{t('cours.sub')}</p>
      </header>

      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {COURSES.map((c, i) => {
          const theme = themeById(c.theme)
          return (
            <Link key={c.theme} to={`/cours/${c.theme}`}
                  className="card-glow group rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 flex flex-col fade-up"
                  style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="flex items-center justify-between">
                <span className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${theme.color}22`, color: theme.color }}>
                  <ThemeIcon icon={theme.icon} size={30} />
                </span>
                <span className="text-4xl font-black text-white/10 group-hover:text-amber-400/30 transition-colors">{String(theme.num).padStart(2, '0')}</span>
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-white leading-snug">{c.title[lang]}</h2>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">{theme.subtitle[lang]} · ⏱ {c.readingMinutes} {t('course.minRead')}</p>
              <p className="mt-3 text-sm text-slate-400 leading-7 line-clamp-3">{c.intro[lang]}</p>
              <span className="mt-4 text-amber-400 text-sm font-bold inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                {t('cours.read')} <span aria-hidden>{lang === 'ar' ? '←' : '→'}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
