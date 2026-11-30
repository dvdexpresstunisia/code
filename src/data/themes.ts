// ─────────────────────────────────────────────────────────────
// ELPERMIS — Carte des thèmes (bilingue FR/AR)
// ─────────────────────────────────────────────────────────────
import { loc, type Loc } from '../lib/loc'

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
  title: Loc
  subtitle: Loc
  color: string
  icon: string
}

export const THEMES: Theme[] = [
  { id: 'permis-b',    num: 1, title: loc('Permis de conduire catégorie B', 'رخصة سياقة من صنف ب'),        subtitle: loc('Catégorie B', 'صنف ب'),            color: '#fbbf24', icon: 'card' },
  { id: 'infractions', num: 2, title: loc('Le conducteur et les infractions au code de la route', 'السائق وجرائم الجولان'), subtitle: loc('Infractions', 'الجرائم'),   color: '#f87171', icon: 'gavel' },
  { id: 'lourds',      num: 3, title: loc('Les véhicules de poids lourds', 'عربات الوزن الثقيل'),          subtitle: loc('Poids lourds', 'الوزن الثقيل'),     color: '#a78bfa', icon: 'truck' },
  { id: 'secours',     num: 4, title: loc('Les accidents de la route et les premiers secours', 'حوادث المرور والإسعافات الأولية'), subtitle: loc('Secours', 'الإسعاف'),   color: '#34d399', icon: 'med' },
  { id: 'transport',   num: 5, title: loc('Le transport public de personnes', 'النقل العمومي للأشخاص'),     subtitle: loc('Transport public', 'النقل العمومي'), color: '#60a5fa', icon: 'bus' },
  { id: 'motos',       num: 6, title: loc('Les motocycles', 'الدراجات النارية'),                           subtitle: loc('Motocycles', 'الدراجات'),           color: '#fb923c', icon: 'moto' },
  { id: 'feux',        num: 7, title: loc('Les feux de la voiture', 'أضواء السيارة'),                       subtitle: loc('Éclairage', 'الأضواء'),             color: '#fde047', icon: 'bulb' },
  { id: 'panneaux',    num: 8, title: loc('La signalisation routière', 'إشارات المرور'),                     subtitle: loc('Panneaux', 'الإشارات'),             color: '#f472b6', icon: 'sign' },
  { id: 'regles',      num: 9, title: loc('Les règles de circulation', 'قواعد الجولان'),                    subtitle: loc('Règles', 'قواعد الجولان'),          color: '#2dd4bf', icon: 'road' },
]

export const themeById = (id: ThemeId): Theme => THEMES.find(t => t.id === id)!
