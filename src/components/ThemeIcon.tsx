// Icônes SVG dessinées pour chaque thème (stroke = currentColor)
export default function ThemeIcon({ icon, size = 28, className = '' }: { icon: string; size?: number; className?: string }) {
  const p = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
    className, 'aria-hidden': true as const,
  }
  switch (icon) {
    case 'card':
      return <svg {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M6 10h4M6 14h7" /><circle cx="17" cy="12" r="2" /></svg>
    case 'gavel':
      return <svg {...p}><path d="M13 6l5 5M9 10l5 5M4 20h9M11 4l6 6M7 8l6 6" /><path d="M14.5 2.5l7 7" /></svg>
    case 'truck':
      return <svg {...p}><path d="M2 7h12v10H2zM14 10h4l3 3v4h-7" /><circle cx="6.5" cy="17" r="1.6" /><circle cx="16.5" cy="17" r="1.6" /></svg>
    case 'med':
      return <svg {...p}><path d="M12 21s-7-4.6-9.3-9.4C1.6 8.4 4.2 5 7.8 5c2 0 3.3 1 4.2 2.3C12.9 6 14.2 5 16.2 5c3.6 0 6.2 3.4 5.1 6.6C19 16.4 12 21 12 21z" /><path d="M12 9v5M9.5 11.5h5" /></svg>
    case 'bus':
      return <svg {...p}><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M3 11h18M7 21v-2M17 21v-2M7 14.5h.01M17 14.5h.01" /></svg>
    case 'moto':
      return <svg {...p}><circle cx="5.5" cy="17" r="3" /><circle cx="18.5" cy="17" r="3" /><path d="M5.5 17l4-8h5l2.5 8M9.5 9L8 6h3M13 9l-1.5-3" /></svg>
    case 'bulb':
      return <svg {...p}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 1 3.5 10.9c-.8.6-1.5 1.3-1.5 2.1h-4c0-.8-.7-1.5-1.5-2.1A6 6 0 0 1 12 3z" /></svg>
    case 'sign':
      return <svg {...p}><polygon points="12,2 22,12 12,22 2,12" /><path d="M12 8v8M8 12h8" /></svg>
    case 'road':
      return <svg {...p}><path d="M9 3L5 21M15 3l4 18" /><path d="M12 6v3M12 12v3M12 18v2" /></svg>
    default:
      return <svg {...p}><circle cx="12" cy="12" r="9" /></svg>
  }
}
