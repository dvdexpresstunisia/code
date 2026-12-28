import { useState } from 'react'
import { Link } from 'react-router-dom'
import { clearProgress, loadAttempts, stats } from '../lib/storage'
import { THEMES, themeById } from '../data/themes'
import ThemeIcon from '../components/ThemeIcon'
import { useLang } from '../lib/i18n'
import SarraBadge from '../components/SarraBadge'

export default function Dashboard() {
  const { t, lang } = useLang()
  const [version, setVersion] = useState(0)
  const s = stats()
  const attempts = loadAttempts()
  const recent = [...attempts].reverse().slice(0, 6)
  const accuracy = s.totalQuestions ? Math.round((s.totalCorrect / s.totalQuestions) * 100) : 0

  if (attempts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center" key={version}>
        <div className="text-6xl">📊</div>
        <h1 className="mt-4 text-3xl font-black text-white">{t('dash.emptyTitle')}</h1>
        <p className="mt-2 text-slate-400">{t('dash.emptyDesc')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/tests" className="px-6 py-3 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold hover:bg-amber-300">{t('dash.emptyCta1')}</Link>
          <Link to="/coach" className="px-6 py-3 rounded-xl border border-teal-400/50 text-teal-300 font-bold hover:bg-teal-400/10">{t('dash.emptyCta2')}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10" key={version}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-teal-300">{t('dash.kicker')}</div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-black text-white">{t('dash.title1')} <span className="text-amber-400">{t('dash.title2')}</span></h1>
        </div>
        <button
          onClick={() => { if (confirm(t('dash.clearConfirm'))) { clearProgress(); setVersion(v => v + 1) } }}
          className="text-xs text-rose-300/80 hover:text-rose-300 border border-rose-400/30 rounded-lg px-3 py-2 hover:bg-rose-400/10">
          {t('dash.clear')}
        </button>
      </header>

      {/* KPI */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { n: String(s.totalAttempts), label: t('dash.kpiAttempts'), glyph: '📝' },
          { n: s.bestAvg.toFixed(1), label: t('dash.kpiAvg'), glyph: '🎯' },
          { n: String(s.passed), label: t('dash.kpiPassed'), glyph: '✅' },
          { n: `${accuracy}%`, label: t('dash.kpiAcc'), glyph: '⚡' },
        ].map(k => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center">
            <div className="text-2xl">{k.glyph}</div>
            <div className="mt-1 text-3xl font-black text-white">{k.n}</div>
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid lg:grid-cols-5 gap-6">
        {/* Performance par axe */}
        <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">{t('dash.perfTitle')}</h2>
          <div className="mt-4 space-y-3">
            {THEMES.map(th => {
              const agg = s.themeAgg[th.id]
              const rate = agg ? agg.correct / agg.total : null
              return (
                <Link key={th.id} to={`/cours/${th.id}`} className="flex items-center gap-3 group">
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${th.color}1f`, color: th.color }}>
                    <ThemeIcon icon={th.icon} size={17} />
                  </span>
                  <span className="text-xs text-slate-300 w-40 sm:w-48 truncate group-hover:text-amber-300" title={th.title[lang]}>{th.title[lang]}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full ${rate === null ? 'bg-white/10' : rate >= 0.7 ? 'bg-emerald-400' : rate >= 0.4 ? 'bg-amber-400' : 'bg-rose-400'}`}
                         style={{ width: rate === null ? '0%' : `${rate * 100}%` }} />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 w-11 text-end">{agg ? `${agg.correct}/${agg.total}` : '—'}</span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Recommandation + historique */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-teal-400/30 bg-teal-400/5 p-5">
            <div className="flex items-center gap-3">
              <span className="block shrink-0 mt-1"><SarraBadge size={52} glow={false} /></span>
              <div className="text-xs font-black uppercase tracking-widest text-teal-300">{t('dash.recoKicker')}</div>
            </div>
            {s.weakThemes.length > 0 ? (
              <p className="mt-3 text-sm text-teal-100 leading-7">
                {t('dash.recoWorst')} <strong>{themeById(s.weakThemes[0].theme).title[lang]}</strong> {t('dash.recoWorstRate')} {Math.round(s.weakThemes[0].rate * 100)}%. {t('dash.recoWorstAction')}
              </p>
            ) : (
              <p className="mt-3 text-sm text-teal-100 leading-7">{t('dash.recoGeneric')}</p>
            )}
            <Link to="/coach" className="mt-3 inline-block text-xs font-bold text-teal-300 border border-teal-400/40 rounded-lg px-3 py-2 hover:bg-teal-400/10">
              {t('dash.recoCta')}
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">{t('dash.historyTitle')}</h2>
            <ul className="mt-3 divide-y divide-white/5 text-sm">
              {recent.map((a, i) => (
                <li key={i} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-300">{t('tests.serieN')} {a.series}</span>
                  <span className={`font-mono font-bold ${a.score >= 24 ? 'text-emerald-300' : 'text-rose-300'}`}>{a.score}/30</span>
                  <span className="text-[10px] text-slate-500">{new Date(a.date).toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'fr-FR')}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
