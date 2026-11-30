// ─────────────────────────────────────────────────────────────
// Timeline de visemes (FR/AR) → morphs ARKit/VRM de Sarra.
// Implémentation autonome : graphe→phonème simplifié + envelopes.
// Morphs ciblés (présents dans sarra7.vrm) :
//   aa · E · ih · oh · ou · PP · FF · jawOpen
// ─────────────────────────────────────────────────────────────

export type VisemeClass = 'a' | 'e' | 'i' | 'o' | 'u' | 'pp' | 'ff' | 'rest'

export interface VisemeEvent {
  viseme: VisemeClass
  start: number
  duration: number
}

export interface VisemeTimeline {
  events: VisemeEvent[]
  total: number
}

const DUR: Record<VisemeClass, number> = {
  a: 0.17, e: 0.15, i: 0.14, o: 0.17, u: 0.15,
  pp: 0.115, ff: 0.125, rest: 0.055,
}

// ─── Français : règles graphème → classe de voyelle ───────────
const FR_DIGRAPHS: Array<[RegExp, VisemeClass]> = [
  [/^(eau|au|aux)/, 'o'],
  [/^(ou|où)/, 'u'],
  [/^(an|am|en|em)/, 'a'],
  [/^(on|om)/, 'o'],
  [/^(in|im|ain|ein|yn)/, 'e'],
  [/^(ai|ei)/, 'e'],
  [/^(oi)/, 'o'],
  [/^(eu|œu|oe)/, 'e'],
  [/^(un|um)/, 'e'],
]

function classifyFrench(text: string): VisemeClass[] {
  const out: VisemeClass[] = []
  let t = text.toLowerCase().replace(/[’']/g, ' ')
  while (t.length) {
    let matched = false
    for (const [re, v] of FR_DIGRAPHS) {
      const m = re.exec(t)
      if (m) { out.push(v); t = t.slice(m[0].length); matched = true; break }
    }
    if (matched) continue
    const c = t[0]
    if (/[.!?…]/.test(c)) { out.push('rest', 'rest', 'rest'); t = t.slice(1); continue }
    if (/[,;:—-]/.test(c)) { out.push('rest', 'rest'); t = t.slice(1); continue }
    if (/\s/.test(c)) { out.push('rest'); t = t.slice(1); continue }
    if (/p|b|m/.test(c)) out.push('pp')
    else if (/f|v/.test(c)) out.push('ff')
    else if (/[aàâä]/.test(c)) out.push('a')
    else if (/[eéèêë]/.test(c)) out.push('e')
    else if (/[iîïy]/.test(c)) out.push('i')
    else if (/[oôö]/.test(c)) out.push('o')
    else if (/[uùûü]/.test(c)) out.push('u')
    else out.push('rest') // consonne muette/recyclée
    t = t.slice(1)
  }
  return out
}

// ─── Arabe : فما فوق الفتحة/الكسرة/الضمة ─────────────────────
function classifyArabic(text: string): VisemeClass[] {
  const out: VisemeClass[] = []
  const chars = [...text]
  for (const c of chars) {
    if (/[\u064B-\u065F\u0670\u06D6-\u06ED]/.test(c)) {
      // harakat : la forme finale de la voyelle vient d'être vue — on pousse la classe
      if (c === '\u064E' || c === '\u064B') out.push('a')        // fatha / tanwin fath
      else if (c === '\u0650' || c === '\u064D') out.push('i')   // kasra / tanwin kasr
      else if (c === '\u064F' || c === '\u064C') out.push('u')   // damma / tanwin damm
      else if (c === '\u0651' || c === '\u0652') out.push('rest')// shadda / sukun
      continue
    }
    if (/[اآى]/.test(c)) out.push('a')
    else if (/[و]/.test(c)) out.push('u')
    else if (/[يئ]/.test(c)) out.push('i')
    else if (/\s/.test(c)) out.push('rest')
    else if (/[.!?،؛؟]/.test(c)) { out.push('rest', 'rest'); }
    else if (/[مبP]/.test(c)) out.push('pp')
    else if (/[ف]/.test(c)) out.push('ff')
    else out.push('rest')
  }
  return out
}

const ARABIC_RE = /[\u0600-\u06FF]/

export function buildVisemeTimeline(text: string, speed = 1.12): VisemeTimeline {
  const clean = (text || '').trim()
  if (!clean) return { events: [], total: 0 }
  const classes = ARABIC_RE.test(clean) ? classifyArabic(clean) : classifyFrench(clean)

  const events: VisemeEvent[] = []
  let t = 0
  for (const v of classes) {
    const d = DUR[v] / speed
    events.push({ viseme: v, start: t, duration: d })
    t += d
  }
  return { events, total: t }
}

// ─── Échantillonnage : poids des morphs au temps t ────────────
export interface MouthWeights {
  aa: number; E: number; ih: number; oh: number; ou: number
  PP: number; FF: number; jawOpen: number
}

export const EMPTY_MOUTH: MouthWeights = { aa: 0, E: 0, ih: 0, oh: 0, ou: 0, PP: 0, FF: 0, jawOpen: 0 }

const ATTACK = 0.085
const RELEASE = 0.14

export function sampleMouth(tl: VisemeTimeline, t: number): MouthWeights {
  const w: MouthWeights = { ...EMPTY_MOUTH }
  if (t < 0 || t > tl.total + RELEASE) return w

  const add = (cls: VisemeClass, amp: number) => {
    for (const ev of tl.events) {
      if (ev.viseme !== cls) continue
      const local = t - ev.start
      if (local < -RELEASE || local > ev.duration + RELEASE) continue
      let env = 1
      if (local < 0) env = 1 + local / RELEASE            // release d'un évènement précédent
      else if (local > ev.duration) env = 1 - (local - ev.duration) / RELEASE
      else if (local < ATTACK) env = local / ATTACK        // attaque douce
      env = Math.max(0, Math.min(1, env))
      contrib(w, cls, amp * env)
    }
  }
  const contrib = (out: MouthWeights, cls: VisemeClass, v: number) => {
    switch (cls) {
      case 'a': out.aa = Math.max(out.aa, v * 0.92); out.jawOpen = Math.max(out.jawOpen, v * 0.42); break
      case 'e': out.E = Math.max(out.E, v * 0.88); out.jawOpen = Math.max(out.jawOpen, v * 0.2); break
      case 'i': out.ih = Math.max(out.ih, v * 0.85); break
      case 'o': out.oh = Math.max(out.oh, v * 0.9); out.jawOpen = Math.max(out.jawOpen, v * 0.26); break
      case 'u': out.ou = Math.max(out.ou, v * 0.88); break
      case 'pp': out.PP = Math.max(out.PP, v * 0.95); break
      case 'ff': out.FF = Math.max(out.FF, v * 0.95); break
      case 'rest': break
    }
  }

  for (const cls of ['a', 'e', 'i', 'o', 'u', 'pp', 'ff'] as VisemeClass[]) add(cls, 1)
  return w
}
