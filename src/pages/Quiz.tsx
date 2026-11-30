import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getSeries, TOTAL_SERIES } from '../data/series'
import { themeById, THEMES } from '../data/themes'
import { saveAttempt, type Attempt } from '../lib/storage'
import { useLang } from '../lib/i18n'
import RoadSign from '../components/RoadSign'

const EXAM_SECONDS = 30 * 60
const PASS_MARK = 24

export default function Quiz() {
  const { n } = useParams<{ n: string }>()
  const { t, lang } = useLang()
  const num = Number(n)
  const valid = Number.isInteger(num) && num >= 1 && num <= TOTAL_SERIES
  const questions = useMemo(() => (valid ? getSeries(num) : []), [valid, num])
  const LETTERS = lang === 'ar' ? ['أ', 'ب', 'ج'] : ['A', 'B', 'C']

  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(questions.length).fill(null))
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS)
  const [finished, setFinished] = useState(false)
  const savedRef = useRef(false)

  // ─── Chrono 30 minutes ───────────────────────────────────
  useEffect(() => {
    if (finished) return
    const id = window.setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(id)
  }, [finished])
  useEffect(() => {
    if (secondsLeft === 0 && !finished) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft])

  const finish = useCallback(() => {
    setFinished(true)
    if (savedRef.current) return
    savedRef.current = true
    const scoreNow = questions.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0)
    const themeStats: Attempt['themeStats'] = {}
    questions.forEach((q, i) => {
      themeStats[q.theme] = themeStats[q.theme] || { correct: 0, total: 0 }
      themeStats[q.theme].total += 1
      if (answers[i] === q.answer) themeStats[q.theme].correct += 1
    })
    saveAttempt({ series: num, score: scoreNow, total: questions.length, date: new Date().toISOString(), themeStats })
  }, [answers, num, questions])

  if (!valid) return <Navigate to="/tests" replace />

  const q = questions[step]
  const answered = picked !== null
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const lowTime = secondsLeft <= 5 * 60
  const score = questions.reduce((s, qq, i) => s + (answers[i] === qq.answer ? 1 : 0), 0)

  const pick = (i: number) => {
    if (answered) return
    setPicked(i)
    setAnswers(a => { const next = [...a]; next[step] = i; return next })
  }

  const next = () => {
    if (picked === null) return
    if (step + 1 < questions.length) {
      setStep(s => s + 1)
      setPicked(null)
    } else {
      finish()
    }
  }

  const reset = () => {
    setStep(0); setPicked(null)
    setAnswers(Array(questions.length).fill(null))
    setSecondsLeft(EXAM_SECONDS); setFinished(false)
    savedRef.current = false
  }

  /* ══════════ ÉCRAN DE RÉSULTAT ══════════ */
  if (finished) {
    const passed = score >= PASS_MARK
    const CIRC = 2 * Math.PI * 54
    const pct = score / questions.length
    const byTheme = THEMES.map(th => {
      const idxs = questions.map((qq, i) => ({ qq, i })).filter(({ qq }) => qq.theme === th.id)
      const ok = idxs.filter(({ qq, i }) => answers[i] === qq.answer).length
      return { theme: th, total: idxs.length, ok }
    }).filter(r => r.total > 0)

    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className={`pop-in inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${passed ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/40' : 'bg-rose-400/10 text-rose-300 border border-rose-400/30'}`}>
          {passed ? t('quiz.passed') : t('quiz.failed')}
        </div>
        <h1 className="mt-4 text-3xl font-black text-white">{t('tests.serieN')} {num} {t('quiz.resultTitle')}</h1>

        {/* Jauge circulaire */}
        <div className="relative w-44 h-44 mx-auto mt-8">
          <svg viewBox="0 0 120 120" className="w-44 h-44 -rotate-90">
            <circle cx="60" cy="60" r="54" stroke="#1f2f47" strokeWidth="12" fill="none" />
            <circle cx="60" cy="60" r="54" stroke={passed ? '#34d399' : '#f87171'} strokeWidth="12" fill="none"
                    strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - pct)}
                    style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-black text-white">{score}</span>
            <span className="text-xs text-slate-400 -mt-0.5">/ {questions.length}</span>
          </div>
        </div>
        <p className="mt-3 text-slate-400 text-sm">{t('quiz.passMark')} {questions.length - score}</p>

        {/* Détail par axe */}
        <div className="mt-8 text-start rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">{t('quiz.breakdown')}</h2>
          <div className="space-y-2.5">
            {byTheme.map(({ theme, total, ok }) => {
              const rate = ok / total
              return (
                <Link key={theme.id} to={`/cours/${theme.id}`} className="flex items-center gap-3 group">
                  <span className="text-xs text-slate-300 w-40 truncate group-hover:text-amber-300" title={theme.title[lang]}>{theme.title[lang]}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full ${rate >= 0.7 ? 'bg-emerald-400' : rate >= 0.4 ? 'bg-amber-400' : 'bg-rose-400'}`}
                         style={{ width: `${rate * 100}%` }} />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 w-10 text-end">{ok}/{total}</span>
                </Link>
              )
            })}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="px-5 py-3 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold hover:bg-amber-300">{t('quiz.retry')}</button>
          <Link to="/coach" className="px-5 py-3 rounded-xl bg-teal-400 text-[#06241d] font-extrabold hover:bg-teal-300">{t('quiz.askCoach')}</Link>
          <Link to="/dashboard" className="px-5 py-3 rounded-xl border border-white/20 text-slate-200 font-bold hover:bg-white/5">{t('quiz.myProgress')}</Link>
          <Link to="/tests" className="px-5 py-3 rounded-xl border border-white/20 text-slate-200 font-bold hover:bg-white/5">{t('quiz.allSeries')}</Link>
        </div>
      </div>
    )
  }

  /* ══════════ ÉCRAN DE QUESTION ══════════ */
  const answeredCorrectly = answered && picked === q.answer
  const progress = ((step + (answered ? 1 : 0)) / questions.length) * 100

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Barre supérieure */}
      <div className="flex items-center justify-between gap-3 text-sm">
        <Link to="/tests" className="text-slate-400 hover:text-amber-300">{t('quiz.exit')}</Link>
        <div className="font-black text-white">{t('quiz.serieN')} {num}</div>
        <div className={`font-mono font-bold tabular-nums px-3 py-1.5 rounded-lg border ${lowTime ? 'text-rose-300 border-rose-400/40 bg-rose-400/10 animate-pulse' : 'text-teal-300 border-teal-400/30 bg-teal-400/5'}`}>
          ⏱ {mm}:{ss}
        </div>
      </div>

      {/* Progression */}
      <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={questions.length}>
        <div className="h-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-1 text-[10px] text-slate-500 text-center">{t('quiz.questionOf')} {step + 1} / {questions.length}</div>

      {/* Carte question */}
      <div key={q.id} className="fade-up mt-4 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border" style={{ color: themeById(q.theme).color, borderColor: `${themeById(q.theme).color}55`, background: `${themeById(q.theme).color}14` }}>
            {themeById(q.theme).subtitle[lang]}
          </span>
          <span className="text-xs text-slate-500">{t('quiz.questionOf')} <span className="text-amber-400 font-black">{step + 1}</span></span>
        </div>

        {q.sign && (
          <div className="mt-5 flex justify-center">
            <div className="p-4 rounded-2xl bg-white shadow-[0_10px_40px_rgba(0,0,0,.4)]">
              <RoadSign kind={q.sign} size={132} />
            </div>
          </div>
        )}

        <h2 dir="auto" className="mt-6 text-xl sm:text-2xl font-extrabold text-white leading-9 text-center">{q.q[lang]}</h2>

        {/* Options */}
        <div className="mt-6 space-y-3 max-w-2xl mx-auto">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.answer
            const isPicked = i === picked
            let cls = 'border-white/15 bg-white/[0.04] hover:border-amber-400/50 hover:bg-amber-400/5 text-slate-100'
            if (answered) {
              if (isCorrect) cls = 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
              else if (isPicked) cls = 'border-rose-400/60 bg-rose-400/15 text-rose-200'
              else cls = 'border-white/10 bg-white/[0.02] text-slate-500'
            }
            return (
              <button key={i} onClick={() => pick(i)} disabled={answered}
                      className={`option-btn w-full flex items-center gap-4 rounded-2xl border-2 px-4 py-4 text-start leading-7 font-semibold ${cls}`}
                      dir="auto">
                <span className="shrink-0 w-9 h-9 rounded-xl bg-[#0f1b2d] border border-white/20 flex items-center justify-center text-amber-300 font-black">{LETTERS[i]}</span>
                <span className="flex-1">{opt[lang]}</span>
                {answered && isCorrect && <span aria-hidden>✅</span>}
                {answered && isPicked && !isCorrect && <span aria-hidden>❌</span>}
              </button>
            )
          })}
        </div>

        {/* Feedback + navigation */}
        {answered && (
          <div className="pop-in mt-5 max-w-2xl mx-auto">
            <div dir="auto"
                 className={`rounded-2xl border px-4 py-3 text-sm leading-7 ${answeredCorrectly ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100' : 'border-rose-400/40 bg-rose-400/10 text-rose-100'}`}>
              <strong className="block text-base mb-1">{answeredCorrectly ? t('quiz.correctTitle') : t('quiz.wrongTitle')}</strong>
              {q.explanation[lang]}
            </div>
            <div className="mt-4 flex justify-center">
              <button onClick={next} autoFocus
                      className="px-8 py-3.5 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold text-lg hover:bg-amber-300 shadow-[0_8px_30px_rgba(251,191,36,.3)]">
                {step + 1 === questions.length ? t('quiz.finish') : t('quiz.next')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
