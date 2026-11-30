import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Sarra from '../components/Sarra'
import SarraBadge from '../components/SarraBadge'
import { coachReply, type CoachMood } from '../lib/coach'
import { speak, stopSpeak, listen, speechSupported, setVoiceLang, listVoices, getStoredVoiceURI, setStoredVoiceURI, getRate, setRate, getPitch, setPitch, type VoiceLang, type RankedVoice } from '../lib/speech'
import { useLang } from '../lib/i18n'
import type { StrKey } from '../i18n/strings'

interface ChatMsg {
  id: number
  role: 'user' | 'coach'
  text: string
  link?: { to: string; label: string }
  suggestions?: string[]
}

let msgId = 0
const nextId = () => ++msgId

export default function Coach() {
  const { t, lang } = useLang()
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [mood, setMood] = useState<CoachMood>('neutral')
  const [speaking, setSpeaking] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [voiceLangState, setVoiceLangState] = useState<VoiceLang>(lang)
  const [voiceList, setVoiceList] = useState<RankedVoice[]>([])
  const [voiceURI, setVoiceURI] = useState<string>('')
  const [rate, setRateState] = useState(getRate())
  const [pitch, setPitchState] = useState(getPitch())
  const [listening, setListening] = useState(false)
  const [utterance, setUtterance] = useState<string | null>(null)
  const [micSupported, setMicSupported] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setVoiceLang(voiceLangState) }, [voiceLangState])
  useEffect(() => {
    const refresh = () => {
      setVoiceList(listVoices(voiceLangState))
      setVoiceURI(getStoredVoiceURI(voiceLangState) ?? '')
    }
    refresh()
    const synth = (window as unknown as { speechSynthesis?: SpeechSynthesis }).speechSynthesis
    synth?.addEventListener('voiceschanged', refresh)
    return () => synth?.removeEventListener('voiceschanged', refresh)
  }, [voiceLangState])
  useEffect(() => {
    const SR = (window as unknown as Record<string, unknown>).SpeechRecognition
      ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    setMicSupported(Boolean(SR))
  }, [])

  const pushCoach = useCallback((rawInput: string) => {
    const reply = coachReply(rawInput, lang)
    setMessages(m => [...m, { id: nextId(), role: 'coach', text: reply.text, link: reply.link, suggestions: reply.suggestions }])
    if (voiceOn && speechSupported()) {
      setMood('talking')
      setUtterance(reply.text)
      speak(reply.text, {
        onStart: () => { setSpeaking(true); setMood('talking') },
        onEnd: () => { setSpeaking(false); setMood(reply.mood); setUtterance(null) },
      })
    } else {
      setMood(reply.mood)
    }
  }, [voiceOn, lang])

  // Salutation d'ouverture — en arabe si l'app est en arabe
  useEffect(() => {
    const timer = window.setTimeout(() => pushCoach(lang === 'ar' ? 'مرحبا' : 'bonjour'), 600)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-scroll
  useEffect(() => {
    const el = chatRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  // Cleanup synthèse vocale
  useEffect(() => () => { stopSpeak(); setUtterance(null) }, [])

  const testVoice = () => {
    stopSpeak()
    speak(voiceLangState === 'ar' ? 'مرحباً! هذه نبرتي، جاهزة نحكي بصوت طبيعي.' : 'Bonjour ! Voici ma voix — la plus naturelle disponible sur ton système.')
  }

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    stopSpeak()
    setMessages(m => [...m, { id: nextId(), role: 'user', text: trimmed }])
    setInput('')
    window.setTimeout(() => pushCoach(trimmed), 250)
  }

  const toggleMic = () => {
    if (listening) return
    setListening(true)
    listen({
      onResult: transcript => { setListening(false); send(transcript) },
      onEnd: () => setListening(false),
      onError: () => setListening(false),
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 lg:py-10">
      <div className="grid lg:grid-cols-5 gap-6">
        {/* ══════════ PANNEAU AVATAR ══════════ */}
        <aside className="lg:col-span-2 rounded-3xl border border-teal-400/25 bg-gradient-to-b from-teal-400/10 via-[#0f1b2d] to-[#0f1b2d] p-6 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-teal-400/10 blur-3xl" aria-hidden />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl" aria-hidden />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-400/10 border border-teal-400/40 text-teal-300 text-[10px] font-black uppercase tracking-[0.25em]">
            <span className="w-2 h-2 rounded-full bg-teal-300 animate-pulse" /> {t('coach.kicker')}
          </div>

          <div className="mt-6">
            <Sarra mood={mood} speaking={speaking} utterance={utterance} size={212} />
          </div>

          <p className="mt-4 text-slate-300 text-sm leading-7 max-w-xs">
            {t('coach.sub')}
          </p>

          {/* Contrôles voix */}
          <div className="mt-5 w-full max-w-xs space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-300">{t('coach.voiceLabel')}</span>
              <button role="switch" aria-checked={voiceOn} aria-label={t('coach.voiceLabel')} onClick={() => { setVoiceOn(v => !v); if (voiceOn) stopSpeak() }}
                      className={`w-11 h-6 rounded-full transition-colors relative ${voiceOn ? 'bg-teal-400' : 'bg-white/15'}`}>
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-[#0f1b2d] transition-all ${voiceOn ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-300">{t('coach.langLabel')}</span>
              <div className="flex rounded-lg overflow-hidden border border-white/15 text-[11px] font-black">
                {(['fr', 'ar'] as VoiceLang[]).map(l => (
                  <button key={l} onClick={() => setVoiceLangState(l)} aria-pressed={voiceLangState === l}
                          className={`px-3 py-1.5 ${voiceLangState === l ? 'bg-amber-400 text-[#0f1b2d]' : 'text-slate-300 hover:bg-white/5'}`}>
                    {l === 'fr' ? 'FR 🇫🇷' : 'AR 🇹🇳'}
                  </button>
                ))}
              </div>
            </div>

            {/* Sélecteur de voix + débit + timbre */}
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-300">{t('coach.voicePick')}</span>
                <div className="flex items-center gap-1.5">
                  <select
                    value={voiceURI}
                    aria-label={t('coach.voicePick')}
                    onChange={e => {
                      const uri = e.target.value
                      setVoiceURI(uri)
                      setStoredVoiceURI(voiceLangState, uri || null)
                    }}
                    className="max-w-[9.5rem] bg-[#0b1524] border border-white/15 rounded-lg text-[10px] px-1.5 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400/60"
                  >
                    <option value="">⭐ {t('coach.voiceAuto')}</option>
                    {voiceList.map(({ voice, quality }) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {quality === 'natural' ? '⭐ ' : ''}{voice.name.replace(/^(Microsoft|Google)\s*/i, '')} ({voice.lang})
                      </option>
                    ))}
                  </select>
                  <button onClick={testVoice} aria-label={t('coach.testVoice')} title={t('coach.testVoice')}
                          className="p-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-amber-300 hover:border-amber-400/50 transition-colors">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>
                  </button>
                </div>
              </div>
              <p className="text-[9px] text-slate-500 leading-snug">{voiceList.length === 0 ? t('coach.noVoices') : t('coach.voiceHint')}</p>
              {([['coach.rate', rate, 0.85, 1.15, (v: number) => { setRate(v); setRateState(v) }],
                ['coach.pitch', pitch, 0.88, 1.18, (v: number) => { setPitch(v); setPitchState(v) }]] as Array<[StrKey, number, number, number, (v: number) => void]>).map(([label, value, min, max, onChange]) => (
                <label key={label} className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                  <span className="w-8 shrink-0">{t(label)}</span>
                  <input type="range" min={min} max={max} step={0.01} value={value}
                         onChange={e => onChange(Number(e.target.value))}
                         className="w-full accent-teal-400 h-1.5 cursor-pointer" />
                  <span className="w-7 text-end text-slate-600 tabular-nums">{value.toFixed(2)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Capacités */}
          <div className="mt-6 text-start w-full max-w-xs">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{t('coach.capsTitle')}</div>
            <ul className="mt-2 text-xs text-slate-400 space-y-1.5">
              <li>{t('coach.cap1')}</li>
              <li>{t('coach.cap2')}</li>
              <li>{t('coach.cap3')}</li>
              <li>{t('coach.cap4')}</li>
            </ul>
          </div>
        </aside>

        {/* ══════════ CONVERSATION ══════════ */}
        <section className="lg:col-span-3 rounded-3xl border border-white/10 bg-[#0b1524] flex flex-col h-[78vh] min-h-[540px] overflow-hidden">
          <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <div className="flex items-center gap-3">
              <button onClick={() => { stopSpeak(); setSpeaking(false); setMood('neutral') }}
                      title={t('coach.mute')} aria-label={t('coach.mute')}
                      className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-amber-300">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
              </button>
              <div>
                <div className="font-extrabold text-white text-sm">{t('coach.chatTitle')}</div>
                <div className="text-[10px] text-emerald-400 font-bold">{t('coach.chatOnline')}</div>
              </div>
            </div>
            {!speechSupported() && <span className="text-[10px] text-amber-400/80">{t('coach.noVoice')}</span>}
          </header>

          {/* Messages */}
          <div ref={chatRef} className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4" aria-live="polite">
            {messages.map(m => (
              <div key={m.id} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {m.role === 'coach' && (
                  <span className="shrink-0 mt-1"><SarraBadge size={32} glow={false} /></span>
                )}
                <div dir="auto" className={`max-w-[82%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-amber-400 text-[#241a02] rounded-tr-sm font-semibold'
                    : 'bg-white/[0.06] border border-white/10 text-slate-100 rounded-tl-sm'
                }`}>
                  {m.text}
                  {m.link && (
                    <Link to={m.link.to} className="mt-2 block text-amber-400 font-bold hover:underline w-fit">
                      {m.link.label} {lang === 'ar' ? '←' : '→'}
                    </Link>
                  )}
                  {m.role === 'coach' && m.suggestions && m.suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5" dir="auto">
                      {m.suggestions.map(sug => (
                        <button key={sug} onClick={() => send(sug)}
                                className="text-[11px] px-2.5 py-1.5 rounded-full border border-teal-400/40 text-teal-300 hover:bg-teal-400/10 transition-colors">
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {speaking && (
              <div className="text-[10px] text-teal-300/80 ps-11 flex items-center gap-2">
                <span className="eq-bar" style={{ height: 10 }} /><span className="eq-bar" style={{ height: 14 }} /><span className="eq-bar" style={{ height: 8 }} />
                {t('coach.speaking')}
              </div>
            )}
          </div>

          {/* Saisie */}
          <form onSubmit={e => { e.preventDefault(); send(input) }} className="border-t border-white/10 p-3 flex items-center gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={listening ? t('coach.listeningPh') : t('coach.inputPh')}
              dir="auto"
              aria-label={t('coach.inputPh')}
              className="flex-1 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
            {micSupported && (
              <button type="button" onClick={toggleMic} aria-pressed={listening}
                      aria-label={t('coach.mic')}
                      className={`p-3 rounded-xl border transition-all ${listening ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse' : 'border-white/15 text-slate-300 hover:text-amber-300 hover:border-amber-400/50'}`}>
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 19v3" />
                </svg>
              </button>
            )}
            <button type="submit" aria-label={t('coach.send')}
                    className="p-3 rounded-xl bg-amber-400 text-[#0f1b2d] hover:bg-amber-300 transition-colors">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden><path d="M3.4 20.4l17.5-7.5a1 1 0 0 0 0-1.9L3.4 3.6a1 1 0 0 0-1.3 1.3L4.9 10 12 12l-7.1 2-2.8 5.1a1 1 0 0 0 1.3 1.3z"/></svg>
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
