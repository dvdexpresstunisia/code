import { useState } from 'react'
import { Link } from 'react-router-dom'
import { clearProgress, loadAttempts, stats } from '../lib/storage'
import { THEMES, themeById } from '../data/themes'
import ThemeIcon from '../components/ThemeIcon'

export default function Dashboard() {
  const [version, setVersion] = useState(0)
  const s = stats()
  const attempts = loadAttempts()
  const recent = [...attempts].reverse().slice(0, 6)
  const accuracy = s.totalQuestions ? Math.round((s.totalCorrect / s.totalQuestions) * 100) : 0

  if (version >= 0 && attempts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl">📊</div>
        <h1 className="mt-4 text-3xl font-black text-white">لوحة التقدم تاعك فاضية!</h1>
        <p className="mt-2 text-slate-400">حل سلسلة واحدة على الأقل باش تظهر هنا إحصائياتك، نقط ضعفك، وخطة المراجعة المقترحة.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/tests" className="px-6 py-3 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold hover:bg-amber-300">ابدأ السلسلة رقم 1</Link>
          <Link to="/coach" className="px-6 py-3 rounded-xl border border-teal-400/50 text-teal-300 font-bold hover:bg-teal-400/10">اسأل Coach Amine</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10" key={version}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-teal-300">Ma progression · لوحة التقدم</div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-black text-white">نتيجتك <span className="text-amber-400">تحت المجهر</span></h1>
        </div>
        <button
          onClick={() => { if (confirm('مسح كل نتائجك؟ لا يمكن التراجع.')) { clearProgress(); setVersion(v => v + 1) } }}
          className="text-xs text-rose-300/80 hover:text-rose-300 border border-rose-400/30 rounded-lg px-3 py-2 hover:bg-rose-400/10">
          مسح التقدم
        </button>
      </header>

      {/* Cartes KPI */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { n: String(s.totalAttempts), label: 'سلسلة محلولة', glyph: '📝' },
          { n: s.bestAvg.toFixed(1), label: 'المعدل العام /30', glyph: '🎯' },
          { n: String(s.passed), label: 'سلاسل ناجحة (≥24)', glyph: '✅' },
          { n: `${accuracy}%`, label: 'دقة الإجابات', glyph: '⚡' },
        ].map(k => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center">
            <div className="text-2xl">{k.glyph}</div>
            <div className="mt-1 text-3xl font-black text-white">{k.n}</div>
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid lg:grid-cols-5 gap-6">
        {/* Performance par thème */}
        <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">الأداء حسب المحاور</h2>
          <div className="mt-4 space-y-3">
            {THEMES.map(t => {
              const agg = s.themeAgg[t.id]
              const rate = agg ? agg.correct / agg.total : null
              return (
                <Link key={t.id} to={`/cours/${t.id}`} className="flex items-center gap-3 group">
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${t.color}1f`, color: t.color }}>
                    <ThemeIcon icon={t.icon} size={17} />
                  </span>
                  <span className="rtl text-xs text-slate-300 w-44 truncate group-hover:text-amber-300">{t.title}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full ${rate === null ? 'bg-white/10' : rate >= 0.7 ? 'bg-emerald-400' : rate >= 0.4 ? 'bg-amber-400' : 'bg-rose-400'}`}
                         style={{ width: rate === null ? '0%' : `${rate * 100}%` }} />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 w-12 text-right">{agg ? `${agg.correct}/${agg.total}` : '—'}</span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Coach insight + historique */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-teal-400/30 bg-teal-400/5 p-5">
            <div className="flex items-center gap-3">
              <img src="/img/avatar-thinking.png" alt="Coach Amine" className="w-14 h-14 rounded-full object-cover border-2 border-teal-400/40" />
              <div className="text-xs font-black uppercase tracking-widest text-teal-300">توصية المدرب</div>
            </div>
            {s.weakThemes.length > 0 ? (
              <p className="rtl mt-3 text-sm text-teal-100 leading-7">
                أضعف محور عندك هو <strong>{themeById(s.weakThemes[0].theme).title}</strong> بنسبة {Math.round(s.weakThemes[0].rate * 100)}% فقط.
                {' '}اقرأ الدرس الموافق مرتين ثم حل سلسلة واحدة مركزة — وراجعني بعدها.
              </p>
            ) : (
              <p className="rtl mt-3 text-sm text-teal-100 leading-7">نتائجك متوازنة 👍 حافظ على إيقاع سلسلتين في الأسبوع على الأقل حتى الامتحان.</p>
            )}
            <Link to="/coach" className="mt-3 inline-block text-xs font-bold text-teal-300 border border-teal-400/40 rounded-lg px-3 py-2 hover:bg-teal-400/10">
              🎙️ حلّل نتائجي مع الكوتش
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">آخر المحاولات</h2>
            <ul className="mt-3 divide-y divide-white/5 text-sm">
              {recent.map((a, i) => (
                <li key={i} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-300">السلسلة رقم {a.series}</span>
                  <span className={`font-mono font-bold ${a.score >= 24 ? 'text-emerald-300' : 'text-rose-300'}`}>{a.score}/30</span>
                  <span className="text-[10px] text-slate-500">{new Date(a.date).toLocaleDateString('fr-FR')}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
