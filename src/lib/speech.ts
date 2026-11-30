// Enveloppe Web Speech API : synthèse vocale + reconnaissance
export type VoiceLang = 'fr' | 'ar'

let currentLang: VoiceLang = 'fr'

export function setVoiceLang(l: VoiceLang) { currentLang = l }
export function getVoiceLang() { return currentLang }

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickVoice(lang: VoiceLang): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return undefined
  if (lang === 'ar') {
    return (
      voices.find(v => /ar[-_]TN/i.test(v.lang)) ||
      voices.find(v => /^ar([-_]|$)/i.test(v.lang)) ||
      voices.find(v => /arab/i.test(v.name))
    )
  }
  return (
    voices.find(v => /fr[-_]FR/i.test(v.lang)) ||
    voices.find(v => /^fr([-_]|$)/i.test(v.lang)) ||
    voices.find(v => /french|français/i.test(v.name))
  )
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
  utter.rate = 1.02
  utter.pitch = 1.0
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
