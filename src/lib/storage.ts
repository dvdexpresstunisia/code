// Progression persistée en localStorage
import type { ThemeId } from '../data/themes'

export interface Attempt {
  series: number
  score: number
  total: number
  date: string
  themeStats: Record<string, { correct: number; total: number }>
}

const KEY = 'elpermis-progress-v1'

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Attempt[]) : []
  } catch {
    return []
  }
}

export function saveAttempt(a: Attempt): Attempt[] {
  const all = [...loadAttempts(), a]
  try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* quota */ }
  return all
}

export function bestScore(series: number): number | null {
  const attempts = loadAttempts().filter(a => a.series === series)
  if (!attempts.length) return null
  return Math.max(...attempts.map(a => a.score))
}

export function stats() {
  const attempts = loadAttempts()
  const totalAttempts = attempts.length
  const bestAvg = attempts.length
    ? attempts.reduce((s, a) => s + a.score, 0) / attempts.length
    : 0
  const passed = attempts.filter(a => a.score >= 24).length
  const themeAgg: Record<string, { correct: number; total: number }> = {}
  for (const a of attempts) {
    for (const [theme, s] of Object.entries(a.themeStats)) {
      themeAgg[theme] = themeAgg[theme] || { correct: 0, total: 0 }
      themeAgg[theme].correct += s.correct
      themeAgg[theme].total += s.total
    }
  }
  const weakThemes = Object.entries(themeAgg)
    .filter(([, s]) => s.total >= 3)
    .map(([theme, s]) => ({ theme: theme as ThemeId, rate: s.correct / s.total, ...s }))
    .sort((a, b) => a.rate - b.rate)
  const totalCorrect = attempts.reduce((s, a) => s + a.score, 0)
  const totalQuestions = attempts.reduce((s, a) => s + a.total, 0)
  return { totalAttempts, bestAvg, passed, weakThemes, themeAgg, totalCorrect, totalQuestions }
}

export function clearProgress() {
  try { localStorage.removeItem(KEY) } catch { /* noop */ }
}
