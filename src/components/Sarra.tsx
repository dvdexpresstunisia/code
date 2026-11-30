// ─────────────────────────────────────────────────────────────
// Sarra — l'assistante de l'app (3D VRM si le modèle est présent,
// badge monogramme en secours). Remplace l'ancien « Avatar ».
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'
import type { CoachMood } from '../lib/coach'
import SarraVrm from './SarraVrm'
import SarraBadge from './SarraBadge'
import { useLang } from '../lib/i18n'

export default function Sarra({
  mood,
  speaking,
  utterance = null,
  size = 200,
  showName = true,
}: {
  mood: CoachMood
  speaking: boolean
  utterance?: string | null
  size?: number
  showName?: boolean
}) {
  const { lang, t } = useLang()
  const [vrmFailed, setVrmFailed] = useState<string | null>(null)
  const use3D = size >= 150 && !vrmFailed

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        className={`relative rounded-3xl p-[6px] transition-shadow duration-500 ${
          speaking ? 'avatar-ring-speaking' : 'avatar-ring'
        }`}
        style={{
          background: 'linear-gradient(160deg, rgba(45,212,191,.28), rgba(251,191,36,.18) 60%, rgba(16,185,129,.25))',
        }}
      >
        {use3D ? (
          <div className="rounded-2xl overflow-hidden bg-[radial-gradient(ellipse_at_50%_28%,#1d3350_0%,#0d1830_72%)]">
            <SarraVrm utterance={utterance} speaking={speaking} mood={mood} size={size} onError={msg => setVrmFailed(msg)} />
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
