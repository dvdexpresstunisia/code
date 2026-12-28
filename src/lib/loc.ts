// Texte localisé FR/AR partagé par thèmes, cours et questions
export interface Loc {
  fr: string
  ar: string
}
export const loc = (fr: string, ar: string): Loc => ({ fr, ar })
export const pick = (l: Loc, lang: 'fr' | 'ar'): string => l[lang]
