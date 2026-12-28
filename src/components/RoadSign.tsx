// Panneaux routiers dessinés en SVG — aucun asset externe
import type { SignKind } from '../data/questions'

export default function RoadSign({ kind, size = 120 }: { kind: SignKind; size?: number }) {
  const s = size
  const common = { width: s, height: s, viewBox: '0 0 100 100', role: 'img' as const }

  switch (kind) {
    case 'stop':
      return (
        <svg {...common} aria-label="Stop">
          <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="#d6001c" stroke="#fff" strokeWidth="5" />
          <text x="50" y="60" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff" fontFamily="Arial, sans-serif">STOP</text>
        </svg>
      )
    case 'cedez':
      return (
        <svg {...common} aria-label="Cédez le passage">
          <polygon points="50,92 6,18 94,18" fill="#fff" stroke="#d6001c" strokeWidth="10" strokeLinejoin="round" />
        </svg>
      )
    case 'vitesse50':
    case 'vitesse90':
      return (
        <svg {...common} aria-label="Limitation de vitesse">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d6001c" strokeWidth="10" />
          <text x="50" y="63" textAnchor="middle" fontSize="30" fontWeight="800" fill="#111" fontFamily="Arial, sans-serif">
            {kind === 'vitesse50' ? '50' : '90'}
          </text>
        </svg>
      )
    case 'sensInterdit':
      return (
        <svg {...common} aria-label="Sens interdit">
          <circle cx="50" cy="50" r="46" fill="#d6001c" stroke="#fff" strokeWidth="4" />
          <rect x="18" y="42" width="64" height="16" rx="2" fill="#fff" />
        </svg>
      )
    case 'priorite':
      return (
        <svg {...common} aria-label="Route prioritaire">
          <polygon points="50,2 98,50 50,98 2,50" fill="#ffd400" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        </svg>
      )
    case 'rondPoint':
      return (
        <svg {...common} aria-label="Rond-point">
          <circle cx="50" cy="50" r="46" fill="#1256a0" stroke="#fff" strokeWidth="4" />
          {[0, 120, 240].map(deg => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <path d="M50 22 a28 28 0 0 1 24 14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
              <polygon points="76,28 84,42 68,44" fill="#fff" />
            </g>
          ))}
        </svg>
      )
    case 'passagePietons':
      return (
        <svg {...common} aria-label="Passage pour piétons">
          <rect x="4" y="4" width="92" height="92" rx="10" fill="#1256a0" stroke="#fff" strokeWidth="4" />
          <polygon points="38,78 50,26 62,78" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
          <circle cx="50" cy="14" r="5" fill="#fff" />
        </svg>
      )
    case 'stationnementInterdit':
      return (
        <svg {...common} aria-label="Arrêt et stationnement interdits">
          <circle cx="50" cy="50" r="46" fill="#1256a0" stroke="#d6001c" strokeWidth="10" />
          <line x1="22" y1="78" x2="78" y2="22" stroke="#d6001c" strokeWidth="10" />
        </svg>
      )
    case 'passageNiveau':
      return (
        <svg {...common} aria-label="Passage à niveau">
          <rect x="0" y="0" width="100" height="100" fill="#fff" />
          <line x1="14" y1="14" x2="86" y2="86" stroke="#d6001c" strokeWidth="12" />
          <line x1="86" y1="14" x2="14" y2="86" stroke="#d6001c" strokeWidth="12" />
          <line x1="14" y1="14" x2="86" y2="86" stroke="#fff" strokeWidth="4" />
          <line x1="86" y1="14" x2="14" y2="86" stroke="#fff" strokeWidth="4" />
        </svg>
      )
    case 'depassementInterdit':
      return (
        <svg {...common} aria-label="Dépassement interdit">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d6001c" strokeWidth="10" />
          <circle cx="33" cy="50" r="9" fill="#d6001c" />
          <circle cx="67" cy="50" r="9" fill="#111" />
        </svg>
      )
    case 'obligationDroite':
      return (
        <svg {...common} aria-label="Obligation d'aller à droite">
          <circle cx="50" cy="50" r="46" fill="#1256a0" stroke="#fff" strokeWidth="4" />
          <path d="M50 78 V34 M50 34 L30 54 M50 34 L70 54" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" transform="rotate(45 50 50)" />
        </svg>
      )
    case 'interdictionKlaxon':
      return (
        <svg {...common} aria-label="Avertisseur sonore interdit">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d6001c" strokeWidth="9" />
          <rect x="30" y="42" width="14" height="16" fill="#111" />
          <path d="M44 34 L64 24 V76 L44 66 Z" fill="#111" />
          <line x1="22" y1="22" x2="78" y2="78" stroke="#d6001c" strokeWidth="8" />
        </svg>
      )
    case 'telephone':
      return (
        <svg {...common} aria-label="Téléphone au volant">
          <circle cx="50" cy="50" r="46" fill="#fbbf24" stroke="#0f1b2d" strokeWidth="6" />
          <path d="M34 30 q-6 0 -6 8 q0 22 24 32 q8 4 12 -4 l4 -8 -12 -8 -6 6 q-10 -6 -14 -14 l6 -6 -8 -12 z"
            fill="#0f1b2d" transform="translate(2 2) scale(0.9)" />
          <line x1="20" y1="20" x2="80" y2="80" stroke="#d6001c" strokeWidth="8" strokeLinecap="round" />
        </svg>
      )
    case 'ceinture':
      return (
        <svg {...common} aria-label="Ceinture de sécurité">
          <rect x="6" y="6" width="88" height="88" rx="14" fill="#0f1b2d" />
          <path d="M28 12 L74 88" stroke="#fbbf24" strokeWidth="12" />
          <rect x="30" y="52" width="42" height="16" rx="4" fill="#e5e7eb" transform="rotate(45 51 60)" />
        </svg>
      )
  }
}
