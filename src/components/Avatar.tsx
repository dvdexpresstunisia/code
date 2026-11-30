import { useEffect, useState } from 'react'
import type { CoachMood } from '../lib/coach'
import { useLang } from '../lib/i18n'

const SRC: Record<CoachMood, string> = {
  neutral: '/img/avatar-neutral.png',
  happy: '/img/avatar-happy.png',
  thinking: '/img/avatar-thinking.png',
  talking: '/img/avatar-talking.png',
}

export default function Avatar({
  mood, speaking, size = 160, showName = true,
}: {
  mood: CoachMood
  speaking: boolean
  size?: number
  showName?: boolean
}) {
  const { lang, t } = useLang()
  const [loaded, setLoaded] = useState<Record<string, boolean>>({})
  useEffect(() => {
    Object.values(SRC).forEach(src => {
      const img = new Image()
      img.src = src
      img.onload = () => setLoaded(l => ({ ...l, [src]: true }))
    })
  }, [])

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        className={`relative rounded-full p-[5px] transition-shadow duration-500 ${
          speaking ? 'avatar-ring-speaking' : 'avatar-ring'
        }`}
        style={{ width: size + 10, height: size + 10 }}
      >
        {/* Halo animé */}
        <div
          className="absolute inset-0 rounded-full avatar-halo"
          style={{ background: speaking
            ? 'radial-gradient(circle, rgba(251,191,36,.45), transparent 70%)'
            : 'radial-gradient(circle, rgba(45,212,191,.35), transparent 70%)' }}
        />
        {Object.entries(SRC).map(([key, src]) => (
          <img
            key={key}
            src={src}
            alt={`Coach Amine — ${key}`}
            draggable={false}
            className={`absolute inset-[5px] rounded-full object-cover transition-opacity duration-300 ${
              mood === key && (loaded[src] ?? true) ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ width: size, height: size }}
          />
        ))}
        {/* Badge « en ligne » */}
        <span className="absolute bottom-2 right-2 w-5 h-5 rounded-full bg-emerald-400 border-2 border-[#0f1b2d] z-10" />
      </div>

      {showName && (
        <div className="text-center">
          <div className="font-extrabold text-amber-300 tracking-wide text-lg leading-tight">COACH AMINE</div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-teal-300/90">
            {speaking ? t('coach.speaking') : (lang === 'ar' ? '● متصل — جاهز نساعدك' : '● En ligne — جاهز نساعدك')}
          </div>
        </div>
      )}

      {/* Barre d'onde vocale */}
      <div className={`flex items-end gap-[3px] h-6 transition-opacity duration-300 ${speaking ? 'opacity-100' : 'opacity-0'}`} aria-hidden>
        {[0.5, 0.9, 0.65, 1, 0.75, 0.55, 0.95, 0.6, 0.8].map((d, i) => (
          <span key={i} className="eq-bar" style={{ animationDelay: `${i * 0.09}s`, animationDuration: `${0.55 + d * 0.5}s` }} />
        ))}
      </div>
    </div>
  )
}
