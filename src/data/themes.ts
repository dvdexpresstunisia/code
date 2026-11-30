// ─────────────────────────────────────────────────────────────
// ELPERMIS — Carte des thèmes (mêmes 9 axes que le site original,
// contenu réécrit, cartes originales)
// ─────────────────────────────────────────────────────────────
export type ThemeId =
  | 'permis-b'
  | 'infractions'
  | 'lourds'
  | 'secours'
  | 'transport'
  | 'motos'
  | 'feux'
  | 'panneaux'
  | 'regles'

export interface Theme {
  id: ThemeId
  num: number
  title: string
  subtitle: string
  color: string
  icon: string // clé d'icône dessinée en SVG côté UI
}

export const THEMES: Theme[] = [
  { id: 'permis-b',   num: 1, title: 'رخصة سياقة من صنف ب',        subtitle: 'Permis catégorie B',        color: '#fbbf24', icon: 'card' },
  { id: 'infractions',num: 2, title: 'السائق وجرائم الجولان',      subtitle: 'Infractions & sanctions',   color: '#f87171', icon: 'gavel' },
  { id: 'lourds',     num: 3, title: 'عربات الوزن الثقيل',         subtitle: 'Poids lourds',              color: '#a78bfa', icon: 'truck' },
  { id: 'secours',    num: 4, title: 'حوادث المرور والإسعافات الأولية', subtitle: 'Accidents & secours',   color: '#34d399', icon: 'med' },
  { id: 'transport',  num: 5, title: 'النقل العمومي للأشخاص',      subtitle: 'Transport de personnes',    color: '#60a5fa', icon: 'bus' },
  { id: 'motos',      num: 6, title: 'الدراجات النارية',           subtitle: 'Motocycles',                color: '#fb923c', icon: 'moto' },
  { id: 'feux',       num: 7, title: 'أضواء السيارة',              subtitle: 'Éclairage & signalisation', color: '#fde047', icon: 'bulb' },
  { id: 'panneaux',   num: 8, title: 'إشارات المرور',              subtitle: 'Panneaux routiers',         color: '#f472b6', icon: 'sign' },
  { id: 'regles',     num: 9, title: 'قواعد الجولان',              subtitle: 'Règles de circulation',     color: '#2dd4bf', icon: 'road' },
]

export const themeById = (id: ThemeId): Theme => THEMES.find(t => t.id === id)!
