import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { TESTIMONIALS } from '../data/testimonials'
import { QUESTIONS } from '../data/questions'
import { THEMES } from '../data/themes'
import { useLang } from '../lib/i18n'

export default function Home() {
  const { t, lang } = useLang()

  return (
    <div>
      {/* ══════════ HERO ══════════ */}
      <section className="relative overflow-hidden">
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 left-0 w-full opacity-25 pointer-events-none" aria-hidden>
          <path d="M0 300 C 400 240, 1000 240, 1440 300" fill="none" stroke="#1f3a5f" strokeWidth="90" />
          <path className="road-dash" d="M0 300 C 400 240, 1000 240, 1440 300" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
        </svg>

        <div className="max-w-7xl mx-auto px-4 pt-10 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-2 gap-10 items-center relative">
          <div className="fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {t('home.badge')}
            </div>
            <h1 className="mt-4 text-4xl sm:text-5xl xl:text-6xl font-black leading-[1.12] tracking-tight text-white">
              {t('home.l1a')}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">{t('home.l1b')}</span>
              <br />
              {t('home.l2a')} <span className="text-amber-400">ELPERMIS</span>
            </h1>
            <p className="mt-5 text-lg text-slate-300 max-w-xl leading-relaxed">
              {t('home.sub')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/tests" className="px-6 py-3.5 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold text-base shadow-[0_8px_30px_rgba(251,191,36,.35)] hover:bg-amber-300 transition-colors">
                {t('home.ctaStart')}
              </Link>
              <Link to="/coach" className="px-6 py-3.5 rounded-xl border border-teal-400/50 text-teal-300 font-bold hover:bg-teal-400/10 transition-colors inline-flex items-center gap-2">
                {t('home.ctaCoach')}
              </Link>
            </div>
            <dl className="mt-8 flex flex-wrap gap-6 text-sm">
              {[
                ['15', t('home.statSeries')],
                [`${QUESTIONS.length}+`, t('home.statQuestions')],
                ['9', t('home.statCourses')],
                ['24/30', t('home.statPass')],
              ].map(([n, label]) => (
                <div key={label as string}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-2xl font-black text-white">{n as string}</dd>
                  <dd className="text-slate-400 text-xs mt-0.5 max-w-[7rem]">{label as string}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative fade-up" style={{ animationDelay: '.15s' }}>
            <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <img
                src="/img/hero-code-route.jpg"
                alt={t('home.examCard')}
                className="w-full h-[420px] sm:h-[480px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f1b2d] via-[#0f1b2d]/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div className="bg-[#0f1b2d]/85 backdrop-blur border border-amber-400/40 rounded-2xl px-4 py-3">
                  <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">{t('home.examCard')}</div>
                  <div className="text-white font-extrabold text-lg leading-tight">{t('home.examFormat')}</div>
                  <div className="text-emerald-400 text-xs font-bold">{t('home.examPass')}</div>
                </div>
                <div className="hidden sm:block bg-teal-400 rounded-2xl px-3 py-2 text-[#06241d] font-black text-2xl shadow-lg pop-in">28<span className="text-sm align-top">/30</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ TÉMOIGNAGES ══════════ */}
      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-center">
          {TESTIMONIALS.map(tm => (
            <figure key={tm.name} className="max-w-xs">
              <blockquote className="text-slate-100 font-semibold">“{tm.quote}”</blockquote>
              <figcaption className="text-amber-400 text-xs font-bold mt-1">— {tm.name}</figcaption>
            </figure>
          ))}
          <div className="text-slate-400 text-xs sm:text-sm">
            <span className="text-white font-bold">+10K</span> {t('home.followers')}
          </div>
        </div>
      </section>

      {/* ══════════ OUTILS INDISPENSABLES ══════════ */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-2xl sm:text-4xl font-black text-white text-center tracking-tight">
          {t('home.toolsTitle1')} <span className="text-amber-400">{t('home.toolsTitle2')}</span> {t('home.toolsTitle3')}
        </h2>
        <p className="text-center text-slate-400 mt-2">{t('home.toolsSub')}</p>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { to: '/cours', title: t('home.t1Title'), desc: t('home.t1Desc'), accent: 'from-amber-400 to-orange-500', glyph: '📖' },
            { to: '/tests', title: t('home.t2Title'), desc: t('home.t2Desc'), accent: 'from-rose-400 to-red-500', glyph: '📝' },
            { to: '/auto-ecole', title: t('home.t3Title'), desc: t('home.t3Desc'), accent: 'from-sky-400 to-blue-600', glyph: '🏫' },
            { to: '/coach', title: t('home.t4Title'), desc: t('home.t4Desc'), accent: 'from-teal-400 to-emerald-500', glyph: '🎙️' },
          ].map(card => (
            <Link key={card.to} to={card.to}
                  className="card-glow group rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 flex flex-col">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.accent} flex items-center justify-center text-2xl shadow-lg`}>
                {card.glyph}
              </div>
              <div className="mt-4 font-extrabold text-lg text-white">{card.title}</div>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-1">{card.desc}</p>
              <span className="mt-4 text-amber-400 text-sm font-bold inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                {t('home.discover')} <span aria-hidden>{lang === 'ar' ? '←' : '→'}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ══════════ COACH + ÉTAPES ══════════ */}
      <section className="max-w-7xl mx-auto px-4 pb-14 grid lg:grid-cols-5 gap-6 items-stretch">
        <div className="lg:col-span-2 rounded-3xl border border-teal-400/25 bg-gradient-to-br from-teal-400/10 to-emerald-400/5 p-6 flex items-center gap-5">
          <Avatar mood="happy" speaking={false} size={110} showName={false} />
          <div>
            <div className="text-teal-300 font-extrabold">{t('home.coachHi')}</div>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">{t('home.coachLine')}</p>
            <Link to="/coach" className="inline-block mt-3 text-xs font-bold text-teal-300 border border-teal-400/40 rounded-lg px-3 py-1.5 hover:bg-teal-400/10">{t('home.coachCta')}</Link>
          </div>
        </div>

        <div className="lg:col-span-3 grid sm:grid-cols-3 gap-4">
          {[
            ['1', t('home.step1t'), t('home.step1d')],
            ['2', t('home.step2t'), t('home.step2d')],
            ['3', t('home.step3t'), t('home.step3d')],
          ].map(([n, title, d]) => (
            <div key={n as string} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0f1b2d] font-black text-lg flex items-center justify-center">{n}</div>
              <div className="mt-3 font-extrabold text-white">{title}</div>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ AXES ══════════ */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <h2 className="text-xl sm:text-2xl font-black text-white">{t('home.axesTitle')}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {THEMES.map(th => (
            <Link key={th.id} to={`/cours/${th.id}`}
                  className="px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] hover:border-amber-400/50 hover:text-amber-300 text-sm text-slate-200 transition-colors">
              <span className="text-amber-400 font-black me-1">{String(th.num).padStart(2, '0')}</span>
              {th.title[lang]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
