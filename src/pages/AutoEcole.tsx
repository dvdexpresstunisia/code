import { useMemo, useState } from 'react'
import { GOVERNORATES, SCHOOLS } from '../data/schools'

export default function AutoEcole() {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  const filteredGov = useMemo(
    () => GOVERNORATES.filter(g => g.toLowerCase().includes(q)),
    [q],
  )
  const verified = SCHOOLS.filter(s => s.status === 'verified' &&
    (!q || s.governorate.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)))

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <header className="text-center">
        <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-teal-300">Auto Écoles · مدارس تعليم السياقة</div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-black text-white">Trouvez une <span className="text-amber-400">auto-école</span> proche de vous</h1>
        <p className="mt-2 text-slate-400">دليل معتمد لمدارس تعليم السياقة في تونس — نُضيف الولايات تباعًا.</p>
        <label className="mt-5 mx-auto max-w-md flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] px-4 focus-within:ring-2 focus-within:ring-amber-400/60">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن ولاية… ex: Ben Arous"
                 aria-label="ابحث عن ولاية" className="w-full bg-transparent py-3 text-sm text-white placeholder-slate-500 focus:outline-none" dir="auto" />
        </label>
      </header>

      {/* Écoles vérifiées */}
      {verified.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-black uppercase tracking-widest text-emerald-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> مدارس مُتحققة — Vérifiées
          </h2>
          <div className="mt-4 grid md:grid-cols-2 gap-5">
            {verified.map(s => (
              <article key={s.name} className="card-glow rounded-2xl border border-emerald-400/25 bg-gradient-to-b from-emerald-400/[0.07] to-transparent p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-extrabold text-white">{s.name}</h3>
                    <p className="mt-1 text-xs uppercase tracking-widest text-amber-400 font-bold">{s.governorate}</p>
                  </div>
                  <span className="text-3xl" aria-hidden>🏫</span>
                </div>
                <p className="mt-4 text-sm text-slate-300 flex items-start gap-2">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 text-rose-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                  {s.address}
                </p>
                {s.phones && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {s.phones.map(p => (
                      <a key={p} href={`tel:${p.replace(/\s/g, '')}`}
                         className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-teal-300 border border-teal-400/30 rounded-lg px-3 py-2 hover:bg-teal-400/10">
                        📞 {p}
                      </a>
                    ))}
                  </div>
                )}
                {s.website && (
                  <a href={s.website} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:underline">
                    🌐 الموقع الإلكتروني ←
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Toutes les gouvernorats */}
      <section className="mt-10">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">كل الولايات — 24 gouvernorat</h2>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {filteredGov.map(g => {
            const has = SCHOOLS.some(s => s.governorate === g)
            return (
              <div key={g} className={`rounded-xl border px-4 py-4 text-center ${has ? 'border-emerald-400/40 bg-emerald-400/[0.06]' : 'border-white/10 bg-white/[0.02]'}`}>
                <div className={`text-sm font-extrabold ${has ? 'text-emerald-300' : 'text-slate-300'}`}>{g}</div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">{has ? '✅ متوفرة' : 'قريبًا'}</div>
              </div>
            )
          })}
          {filteredGov.length === 0 && <p className="col-span-full text-center text-slate-500 py-6">لا توجد ولاية مطابقة — جرّب "Ben Arous" مثلًا.</p>}
        </div>
      </section>

      {/* Proposer une école */}
      <div className="mt-10 rounded-2xl border border-amber-400/25 bg-amber-400/5 p-6 text-center">
        <h2 className="text-lg font-extrabold text-amber-300">عندك مدرسة سياقة وتريد تظهر في الدليل؟</h2>
        <p className="mt-1 text-sm text-slate-300">ابعث لنا الاسم والعنوان والهاتف على صفحة ELPERMIS في فيسبوك — الإضافة مجانية.</p>
        <a href="https://www.facebook.com/211053108913287" target="_blank" rel="noreferrer"
           className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold hover:bg-amber-300">
          📩 تواصل معنا عبر فيسبوك
        </a>
      </div>
    </div>
  )
}
