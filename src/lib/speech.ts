// Enveloppe Web Speech API : synthèse vocale + reconnaissance
export type VoiceLang = 'fr' | 'ar'

let currentLang: VoiceLang = 'fr'

export function setVoiceLang(l: VoiceLang) { currentLang = l }
export function getVoiceLang() { return currentLang }

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// ─── Voix : classement « naturel » ────────────────────────────
export type VoiceQuality = 'natural' | 'standard'
export interface RankedVoice {
  voice: SpeechSynthesisVoice
  quality: VoiceQuality
  score: number
}

// Voix neuronales/gratuites les plus humaines selon la plateforme
const NATURAL_RE = /natural|neural|wavenet|premium|enhanced|online|neuron/i
const GOOD_NAMES_FR = /denise|henri|éloïse|eloise|sylvie|kurt|amelie|upmc|siwis|claude|hortense|google français/i
const GOOD_NAMES_AR = /salma|hala|zariyah|salim|tarik|kareem|naayf|hoda|google (العربية|arabic|سعودي|egypt)/i

function scoreVoice(v: SpeechSynthesisVoice, lang: VoiceLang): number {
  let score = 0
  const name = v.name
  const vl = v.lang.replace('_', '-').toLowerCase()
  if (NATURAL_RE.test(name)) score += 120
  if (lang === 'fr') {
    if (GOOD_NAMES_FR.test(name)) score += 80
    if (vl.startsWith('fr-fr')) score += 30
    else if (vl.startsWith('fr')) score += 15
  } else {
    if (GOOD_NAMES_AR.test(name)) score += 80
    if (/^ar-(tn|dz|ma)/i.test(vl)) score += 35      // Maghreb en priorité
    else if (vl.startsWith('ar')) score += 18         // arabe standard sinon
  }
  if (!v.localService) score += 12                    // Voix cloud (gratuites : Google FR…) souvent plus humaines
  return score
}

/** Voix compatibles avec la langue, triées de la plus humaine à la moins humaine. */
export function listVoices(lang: VoiceLang): RankedVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const all = window.speechSynthesis.getVoices()
  const match = all.filter(v => {
    const vl = v.lang.replace('_', '-').toLowerCase()
    const name = v.name.toLowerCase()
    return lang === 'ar' ? /^ar/.test(vl) || /arab/i.test(name) : /^fr/.test(vl) || /french|français|francais/i.test(name)
  })
  return match
    .map(voice => {
      const score = scoreVoice(voice, lang)
      return { voice, score, quality: (score >= 100 ? 'natural' : 'standard') as VoiceQuality }
    })
    .sort((a, b) => b.score - a.score)
}

/** Meilleure voix disponible, ou null si aucune. */
export function pickBestVoice(lang: VoiceLang): SpeechSynthesisVoice | null {
  const ranked = listVoices(lang)
  if (ranked.length) return ranked[0].voice
  return null
}

// ─── Persistance : voix / débit / timbre ──────────────────────
const voiceKey = (lang: VoiceLang) => `elpermis-voice-${lang}`
const RATE_KEY = 'elpermis-voice-rate'
const PITCH_KEY = 'elpermis-voice-pitch'

export function getStoredVoiceURI(lang: VoiceLang): string | null {
  try { return localStorage.getItem(voiceKey(lang)) } catch { return null }
}
export function setStoredVoiceURI(lang: VoiceLang, uri: string | null) {
  try { uri ? localStorage.setItem(voiceKey(lang), uri) : localStorage.removeItem(voiceKey(lang)) } catch { /* noop */ }
}
export function getRate(): number {
  try { return Number(localStorage.getItem(RATE_KEY)) || 0.97 } catch { return 0.97 }
}
export function setRate(rate: number) {
  try { localStorage.setItem(RATE_KEY, String(rate)) } catch { /* noop */ }
}
export function getPitch(): number {
  try { return Number(localStorage.getItem(PITCH_KEY)) || 1.0 } catch { return 1.0 }
}
export function setPitch(pitch: number) {
  try { localStorage.setItem(PITCH_KEY, String(pitch)) } catch { /* noop */ }
}

function resolveVoice(lang: VoiceLang): SpeechSynthesisVoice | undefined {
  const stored = getStoredVoiceURI(lang)
  const list = listVoices(lang)
  if (stored) {
    const hit = list.find(r => r.voice.voiceURI === stored)
    if (hit) return hit.voice
  }
  return list[0]?.voice
}

function pickVoice(lang: VoiceLang): SpeechSynthesisVoice | undefined {
  return resolveVoice(lang)
}

export function speak(
  text: string,
  opts: { onStart?: () => void; onEnd?: () => void; onError?: () => void } = {},
): void {
  if (!speechSupported()) { opts.onEnd?.(); return }
  const synth = window.speechSynthesis
  synth.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  const lang = currentLang
  const voice = pickVoice(lang)
  if (voice) utter.voice = voice
  utter.lang = voice?.lang || (lang === 'ar' ? 'ar' : 'fr-FR')
  utter.rate = getRate()
  utter.pitch = getPitch()
  utter.volume = 1
  utter.onstart = () => opts.onStart?.()
  const done = () => opts.onEnd?.()
  utter.onend = done
  utter.onerror = () => { opts.onError?.(); opts.onEnd?.() }
  // Les voix peuvent charger en asynchrone au premier appel
  if (!window.speechSynthesis.getVoices().length) {
    window.speechSynthesis.onvoiceschanged = () => {
      const v = pickVoice(lang)
      if (v) utter.voice = v
      synth.speak(utter)
    }
    window.speechSynthesis.getVoices()
  } else {
    synth.speak(utter)
  }
}

export function stopSpeak() {
  if (speechSupported()) window.speechSynthesis.cancel()
}

export interface ListenHandle { stop: () => void }

export function listen(opts: {
  onResult: (transcript: string) => void
  onEnd?: () => void
  onError?: (err: string) => void
}): ListenHandle | null {
  const SR = (window as unknown as Record<string, unknown>).SpeechRecognition
    ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition
  if (!SR) { opts.onError?.('not-supported'); return null }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rec = new (SR as any)()
  rec.lang = currentLang === 'ar' ? 'ar' : 'fr-FR'
  rec.interimResults = false
  rec.maxAlternatives = 1
  rec.onresult = (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => {
    opts.onResult(e.results[0][0].transcript)
  }
  rec.onend = () => opts.onEnd?.()
  rec.onerror = (e: { error?: string }) => { opts.onError?.(e?.error ?? 'error'); opts.onEnd?.() }
  try { rec.start() } catch { opts.onError?.('start-failed'); return null }
  return { stop: () => { try { rec.stop() } catch { /* noop */ } } }
}
