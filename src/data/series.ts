// ─────────────────────────────────────────────────────────────
// Assemblage déterministe des 15 séries (seed fixe) + option shuffle
// ─────────────────────────────────────────────────────────────
import type { Question } from './questions'
import { QUESTIONS } from './questions'
import { THEMES } from './themes'
import type { Loc } from '../lib/loc'

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const TOTAL_SERIES = 15
export const QUESTIONS_PER_SERIES = 30

// Mélange l'ordre des 3 options pour éviter le biais « toujours أ »
function shuffleOptions(q: Question, rng: () => number): Question {
  const order = shuffle([0, 1, 2] as const, rng)
  const options = order.map(i => q.options[i]) as [Loc, Loc, Loc]
  return { ...q, options, answer: order.indexOf(q.answer) as 0 | 1 | 2 }
}

export function getSeries(n: number): Question[] {
  const rng = mulberry32(n * 9973 + 17)
  const pools = THEMES.map(t => shuffle(QUESTIONS.filter(q => q.theme === t.id), rng))
  const picked: Question[] = []
  let idx = 0
  while (picked.length < QUESTIONS_PER_SERIES && idx < 900) {
    const pool = pools[idx % THEMES.length]
    const round = Math.floor(idx / THEMES.length)
    const q = pool[(round + n * 3) % pool.length]
    if (!picked.includes(q)) picked.push(q)
    idx++
  }
  return picked.map(q => shuffleOptions(q, rng))
}
