// ─────────────────────────────────────────────────────────────
// Sarra — l'assistante de l'app (3D VRM si le modèle est présent,
// badge monogramme en secours). Réglages manuels taille/position.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react'
import type { CoachMood } from '../lib/coach'
import SarraVrm from './SarraVrm'
import SarraBadge from './SarraBadge'
import { useLang } from '../lib/i18n'
import type { StrKey } from '../i18n/strings'

export interface AvatarAdjust {
  scale: number   // taille de l'avatar (facteur)
  x: number       // décalage horizontal (px)
  y: number       // décalage vertical (px)
  zoom: number    // recul caméra (1 = défaut, <1 rapproche)
}
const DEFAULT_ADJ: AvatarAdjust = { scale: 1, x: 0, y: 0, zoom: 1 }
const ADJ_KEY = 'elpermis-avatar-controls'

function loadAdj(): AvatarAdjust {
  try { return { ...DEFAULT_ADJ, ...JSON.parse(localStorage.getItem(ADJ_KEY) ?? '{}') } } catch { return { ...DEFAULT_ADJ } }
}

export default function Sarra({
  mood,
  speaking,
  utterance = null,
  size = 200,
  showName = true,
  adjustable = true,
}: {
  mood: CoachMood
  speaking: boolean
  utterance?: string | null
  size?: number
  showName?: boolean
  adjustable?: boolean
}) {
  const { lang, t } = useLang()
  const [vrmFailed, setVrmFailed] = useState<string | null>(null)
  const [adj, setAdj] = useState<AvatarAdjust>(loadAdj)
  const [panelOpen, setPanelOpen] = useState(false)
  const use3D = size >= 150 && !vrmFailed
  const canAdjust = adjustable && size >= 150

  useEffect(() => {
    try { localStorage.setItem(ADJ_KEY, JSON.stringify(adj)) } catch { /* noop */ }
  }, [adj])

  const set = (patch: Partial<AvatarAdjust>) => setAdj(a => ({ ...a, ...patch }))
  const dir = (lang === 'ar' ? 'rtl' : 'ltr') as 'rtl' | 'ltr'

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="relative">
        {/* Gear de réglage */}
        {canAdjust && (
          <button
            onClick={() => setPanelOpen(o => !o)}
            aria-expanded={panelOpen}
            aria-label={t('adj.title')}
            title={t('adj.title')}
            className="absolute top-1.5 end-1.5 z-20 w-8 h-8 rounded-full bg-black/55 backdrop-blur border border-white/15 text-slate-300 hover:text-amber-300 hover:border-amber-400/50 flex items-center justify-center transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
        )}

        <div
          className={`relative rounded-3xl p-[6px] transition-shadow duration-500 ${
            speaking ? 'avatar-ring-speaking' : 'avatar-ring'
          }`}
          style={{
            background: 'linear-gradient(160deg, rgba(45,212,191,.28), rgba(251,191,36,.18) 60%, rgba(16,185,129,.25))',
            transform: `translate(${adj.x}px, ${adj.y}px) scale(${adj.scale})`,
          }}
        >
          {use3D ? (
            <div className="rounded-2xl overflow-hidden bg-[radial-gradient(ellipse_at_50%_28%,#1d3350_0%,#0d1830_72%)]">
              <SarraVrm utterance={utterance} speaking={speaking} mood={mood} size={size} zoom={adj.zoom} onError={msg => setVrmFailed(msg)} />
            </div>
          ) : (
            <div
              className="rounded-2xl flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_30%,#16324f_0%,#0d1830_78%)]"
              style={{ width: size, height: size }}
            >
              <SarraBadge size={Math.round(size * 0.52)} speaking={speaking} />
            </div>
          )}
          {/* Badge « en ligne » */}
          <span className="absolute bottom-3 right-3 w-5 h-5 rounded-full bg-emerald-400 border-2 border-[#0f1b2d] z-10" />
        </div>

        {/* Panneau de réglage — inline, sous l'avatar (le panneau parent est overflow-hidden) */}
        {canAdjust && panelOpen && (
          <div dir={dir} className="w-full max-w-[15rem] mx-auto mt-2 rounded-2xl border border-white/15 bg-[#0b1524]/95 backdrop-blur p-3 shadow-xl text-start">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-300">{t('adj.title')}</span>
              <button onClick={() => setAdj({ ...DEFAULT_ADJ })} className="text-[10px] font-bold text-slate-500 hover:text-amber-300">{t('adj.reset')}</button>
            </div>
            {([
              ['adj.size', 'scale', 0.72, 1.35, 0.01, adj.scale, v => set({ scale: v })],
              ['adj.x', 'x', -48, 48, 1, adj.x, v => set({ x: v })],
              ['adj.y', 'y', -48, 48, 1, adj.y, v => set({ y: v })],
              ['adj.zoom', 'zoom', 0.68, 1.5, 0.01, adj.zoom, v => set({ zoom: v })],
            ] as Array<[StrKey, string, number, number, number, number, (v: number) => void]>).map(([label, key, min, max, step, value, onChange]) => (
              <label key={key} className="block mb-2 last:mb-0">
                <span className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                  <span>{t(label)}</span>
                  <span className="text-slate-600 tabular-nums">{value.toFixed(step < 1 ? 2 : 0)}</span>
                </span>
                <input type="range" min={min} max={max} step={step} value={value}
                       onChange={e => onChange(Number(e.target.value))}
                       className="mt-0.5 w-full accent-amber-400 h-1.5 cursor-pointer" />
              </label>
            ))}
          </div>
        )}
      </div>

      {showName && (
        <div className="text-center">
          <div className="font-extrabold text-amber-300 tracking-[0.12em] text-xl leading-tight">SARRA</div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-teal-300/90">
            {speaking ? t('coach.speaking') : (lang === 'ar' ? '● متصلة — جاهزة تعاونك' : '● En ligne — prête à vous aider')}
          </div>
        </div>
      )}

      {vrmFailed && showName && (
        <p className="text-[10px] text-amber-400/80 max-w-[16rem] text-center leading-snug" title={vrmFailed}>
          {lang === 'ar' ? 'تعذر تحميل الموديل ثلاثي الأبعاد — وضع الأيقونة مفعّل' : 'Mode 3D indisponible — affiche le monogramme'}
        </p>
      )}

      {/* Barre d’onde vocale */}
      <div className={`flex items-end gap-[3px] h-6 transition-opacity duration-300 ${speaking ? 'opacity-100' : 'opacity-0'}`} aria-hidden>
        {[0.5, 0.9, 0.65, 1, 0.75, 0.55, 0.95, 0.6, 0.8].map((d, i) => (
          <span key={i} className="eq-bar" style={{ animationDelay: `${i * 0.09}s`, animationDuration: `${0.55 + d * 0.5}s` }} />
        ))}
      </div>
    </div>
  )
}
