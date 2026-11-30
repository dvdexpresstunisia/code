import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { TOTAL_SERIES, getSeries } from '../data/series'
import { bestScore, loadAttempts } from '../lib/storage'
import { themeById, type ThemeId } from '../data/themes'
import { useLang } from '../lib/i18n'

export default function Tests() {
  const { t, lang } = useLang()
  const attempts = loadAttempts()
  const lastAttempt = attempts[attempts.length - 1]
  const seriesList = useMemo(() => Array.from({ length: TOTAL_SERIES }, (_, i) => i + 1).map(n => {
    const qs = getSeries(n)
    const counts: Record<string, number> = {}
    qs.forEach(q => { counts[q.theme] = (counts[q.theme] || 0) + 1 })
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]
    return { n, dominant: dominant ? themeById(dominant as ThemeId) : null, best: bestScore(n) }
  }), [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <header className="text-center">
        <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-teal-300">{t('tests.kicker')}</div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-black text-white">{t('tests.title1')} <span className="text-amber-400">{t('tests.title2')}</span></h1>
        <p className="mt-3 text-slate-300 max-w-2xl mx-auto leading-8">{t('tests.sub')}</p>
        <div className="mt-5 inline-flex flex-wrap justify-center gap-3 text-xs text-slate-400">
          <span className="px-3 py-1.5 rounded-full border border-white/10">{t('tests.chipTime')}</span>
          <span className="px-3 py-1.5 rounded-full border border-white/10">{t('tests.chipQuestions')}</span>
          <span className="px-3 py-1.5 rounded-full border border-white/10">{t('tests.chipPass')}</span>
          <span className="px-3 py-1.5 rounded-full border border-white/10">{t('tests.chipFeedback')}</span>
        </div>
      </header>

      {lastAttempt && (
        <div className="mt-6 mx-auto max-w-2xl rounded-2xl border border-amber-400/30 bg-amber-400/5 px-5 py-3 text-center text-sm text-amber-200">
          {t('tests.lastAttempt')} <strong>{t('tests.serieN')} {lastAttempt.series} — {lastAttempt.score}/30</strong>
          {' '}{lastAttempt.score >= 24 ? t('tests.passed') : t('tests.failed')}
        </div>
      )}

      <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {seriesList.map(({ n, dominant, best }) => {
          const passed = best !== null && best >= 24
          return (
            <Link key={n} to={`/tests/serie/${n}`}
                  className="card-glow group rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-4 text-center flex flex-col">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">{t('tests.seriesLabel')}</div>
              <div className="text-4xl font-black text-white group-hover:text-amber-400 transition-colors">{n}</div>
              <div className="mt-2 text-[10px] text-slate-500 min-h-[1rem]">
                {dominant ? <>{t('tests.dominant')} <span>{dominant.title[lang]}</span></> : null}
              </div>
              <div className="mt-3 h-8 flex items-center justify-center">
                {best === null ? (
                  <span className="text-[11px] px-2 py-1 rounded-full border border-white/15 text-slate-400">{t('tests.notDone')}</span>
                ) : (
                  <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold ${passed ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/40' : 'bg-rose-400/10 text-rose-300 border border-rose-400/30'}`}>
                    {t('tests.best')} {best}/30 {passed ? '✅' : ''}
                  </span>
                )}
              </div>
              <div className="mt-auto pt-3 text-xs font-bold text-amber-400 group-hover:underline">{t('tests.start')} {lang === 'ar' ? '←' : '→'}</div>
            </Link>
          )
        })}
      </div>

      <p className="mt-8 text-center text-xs text-slate-500 max-w-2xl mx-auto">{t('tests.disclaimer')}</p>
    </div>
  )
}
