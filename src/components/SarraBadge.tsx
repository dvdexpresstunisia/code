// Badge léger « Sarra » — monogramme animé (sans 3D ni image lourde)
export default function SarraBadge({
  size = 56, speaking = false, glow = true,
}: {
  size?: number
  speaking?: boolean
  glow?: boolean
}) {
  return (
    <div
      className="relative rounded-full flex items-center justify-center shrink-0 select-none"
      style={{
        width: size, height: size,
        background: 'linear-gradient(140deg, #2dd4bf 0%, #10b981 55%, #0f766e 100%)',
        boxShadow: speaking
          ? '0 0 0 3px rgba(251,191,36,.75), 0 0 34px rgba(45,212,191,.5)'
          : glow ? '0 0 0 2px rgba(45,212,191,.5), 0 0 22px rgba(45,212,191,.3)' : 'none',
        transition: 'box-shadow .4s ease',
      }}
      aria-hidden
    >
      <span
        className="font-black text-[#06241d] leading-none"
        style={{ fontSize: size * 0.48 }}
      >
        S
      </span>
      {speaking && (
        <span className="absolute -bottom-1 -right-1 flex items-end gap-[2px] h-4 px-1.5 rounded-full bg-[#0f1b2d] border border-teal-400/50" aria-hidden>
          {[0.6, 1, 0.75].map((d, i) => (
            <span key={i} className="eq-bar" style={{ height: 10, animationDelay: `${i * 0.13}s`, animationDuration: `${0.5 + d * 0.4}s` }} />
          ))}
        </span>
      )}
    </div>
  )
}
