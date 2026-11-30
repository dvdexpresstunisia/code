import { Link, Navigate, useParams } from 'react-router-dom'
import { courseByTheme } from '../data/courses'
import { themeById, THEMES, type ThemeId } from '../data/themes'
import { questionsByTheme } from '../data/questions'
import ThemeIcon from '../components/ThemeIcon'
import { useLang } from '../lib/i18n'
import SarraBadge from '../components/SarraBadge'

export default function CoursDetail() {
  const { theme } = useParams<{ theme: string }>()
  const { t, lang } = useLang()
  const valid = THEMES.some(th => th.id === theme)
  if (!valid) return <Navigate to="/cours" replace />

  const id = theme as ThemeId
  const course = courseByTheme(id)
  const meta = themeById(id)
  const nbQuestions = questionsByTheme(id).length
  const idx = THEMES.findIndex(th => th.id === id)
  const prev = THEMES[(idx - 1 + THEMES.length) % THEMES.length]
  const next = THEMES[(idx + 1) % THEMES.length]
  const arrow = lang === 'ar' ? '←' : '→'

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Fil d'Ariane */}
      <nav className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/cours" className="hover:text-amber-300">{t('course.backToCours')}</Link>
        <span aria-hidden>/</span>
        <span className="text-amber-400 font-bold">{meta.subtitle[lang]}</span>
      </nav>

      <header className="mt-4 flex items-start gap-4 fade-up">
        <span className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center" style={{ background: `${meta.color}22`, color: meta.color }}>
          <ThemeIcon icon={meta.icon} size={40} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">{course.title[lang]}</h1>
          <div className="mt-1 text-xs text-slate-500 font-semibold">⏱ {course.readingMinutes} {t('course.minRead')} · {nbQuestions} {t('course.questionsForReview')}</div>
        </div>
      </header>

      {/* Intro */}
      <p className="fade-up mt-6 text-lg text-slate-200 leading-8 border-s-4 border-amber-400/70 ps-4 bg-amber-400/5 rounded-e-xl py-3 pe-4" style={{ animationDelay: '.08s' }}>
        {course.intro[lang]}
      </p>

      {/* Points essentiels */}
      <section className="fade-up mt-8" style={{ animationDelay: '.14s' }}>
        <h2 className="text-xl font-extrabold text-amber-300">{t('course.pointsTitle')}</h2>
        <ul className="mt-3 space-y-3">
          {course.points.map((p, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-slate-100 leading-7">
              <span className="shrink-0 mt-0.5 w-6 h-6 rounded-md bg-amber-400/15 text-amber-300 text-xs font-black flex items-center justify-center">{i + 1}</span>
              <span>{p[lang]}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Règles d'or */}
      <section className="fade-up mt-8 rounded-2xl border border-teal-400/30 bg-teal-400/5 p-5" style={{ animationDelay: '.2s' }}>
        <h2 className="text-lg font-extrabold text-teal-300">{t('course.keyRulesTitle')}</h2>
        <ul className="mt-3 space-y-2">
          {course.keyRules.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-teal-100 leading-7">
              <span aria-hidden className="mt-1">◆</span>{r[lang]}
            </li>
          ))}
        </ul>
      </section>

      {/* Navigation + CTA */}
      <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <Link to={`/cours/${prev.id}`} className="text-sm text-slate-400 hover:text-amber-300">
          {t('course.prev')} {prev.title[lang]}
        </Link>
        <Link to="/tests" className="px-6 py-3 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold text-center hover:bg-amber-300">
          {t('course.ctaTest')}
        </Link>
        <Link to={`/cours/${next.id}`} className="text-sm text-slate-400 hover:text-amber-300 sm:text-end">
          {t('course.next')} {next.title[lang]} {arrow}
        </Link>
      </div>

      {/* Coach helper */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-gradient-to-r from-teal-400/10 to-transparent p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <span className="block shrink-0 mt-1"><SarraBadge size={52} glow={false} /></span>
        <p className="text-sm text-slate-300 flex-1">{t('course.coachLine')}</p>
        <Link to="/coach" className="px-4 py-2 rounded-lg border border-teal-400/50 text-teal-300 text-sm font-bold hover:bg-teal-400/10 whitespace-nowrap">{t('course.coachCta')}</Link>
      </div>
    </div>
  )
}
