import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import SarraBadge from '../components/SarraBadge'
import { coachReply, type CoachMood } from '../lib/coach'
import { speak, stopSpeak, listen, speechSupported, setVoiceLang, type VoiceLang } from '../lib/speech'
import { useLang } from '../lib/i18n'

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
  const [listening, setListening] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const iframeReady = useRef(false)
  const lastMoodRef = useRef<CoachMood>('neutral')
  const [micSupported, setMicSupported] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setVoiceLang(voiceLangState) }, [voiceLangState])
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'sarra:lang', lang }, '*')
  }, [lang])

  // Pont iframe → app : start/end de la parole de Sarra
  // Ctrl+Shift+K hors cadre : studio Sarra dans une fenêtre volante (contextuel :
  // fenêtre popup entière, bouton « Fermer » = la fermer) ; focus dans l'iframe
  // → bascule le panneau flottant compact dans le cadre.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.code === 'KeyK') {
        e.preventDefault()
        const opened = window.open(
          '/sarra/index.html?shell=settings&popup=1',
          'sarra-studio',
          'popup=yes,width=1120,height=760,menubar=no,toolbar=no,location=no,status=no',
        )
        if (!opened) iframeRef.current?.contentWindow?.postMessage({ type: 'sarra:settings' }, '*')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.source !== iframeRef.current?.contentWindow) return
      const d = (e.data ?? {}) as { type?: string }
      if (d.type === 'sarra:start') { setSpeaking(true); setMood('talking') }
      else if (d.type === 'sarra:end') { setSpeaking(false); setMood(lastMoodRef.current) }
      else if (d.type === 'sarra:ready') { greetRef.current?.() }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])
  useEffect(() => {
    const SR = (window as unknown as Record<string, unknown>).SpeechRecognition
      ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    setMicSupported(Boolean(SR))
  }, [])

  const pushCoach = useCallback((rawInput: string) => {
    const reply = coachReply(rawInput, lang)
    setMessages(m => [...m, { id: nextId(), role: 'coach', text: reply.text, link: reply.link, suggestions: reply.suggestions }])
    lastMoodRef.current = reply.mood
    if (voiceOn && (iframeReady.current || speechSupported())) {
      setMood('talking')
      stopSpeak()
      if (iframeReady.current) {
        // Version Electron complète : même pipeline de voix + lipsync calibré
        iframeRef.current?.contentWindow?.postMessage({ type: 'sarra:say', text: reply.text }, '*')
      } else {
        // Secours : synthèse top-level si l'iframe n'est pas encore chargée
        speak(reply.text, {
          onStart: () => { setSpeaking(true); setMood('talking') },
          onEnd: () => { setSpeaking(false); setMood(reply.mood) },
        })
      }
    } else {
      setMood(reply.mood)
    }
  }, [voiceOn, lang])

  // Salutation d'ouverture — attendre que le modèle 3D soit prêt
  // (lipsync vivant dès la première phrase), sinon timeout de secours.
  const greetedRef = useRef(false)
  const greetRef = useRef<(() => void) | null>(null)
  greetRef.current = () => {
    if (greetedRef.current) return
    greetedRef.current = true
    pushCoach(lang === 'ar' ? 'مرحبا' : 'bonjour')
  }
  useEffect(() => {
    const timer = window.setTimeout(() => greetRef.current?.(), 4500)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-scroll
  useEffect(() => {
    const el = chatRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  // Cleanup synthèse vocale
  const stopAll = useCallback(() => {
    stopSpeak()
    iframeRef.current?.contentWindow?.postMessage({ type: 'sarra:stop' }, '*')
    setSpeaking(false)
  }, [])
  useEffect(() => () => stopAll(), [stopAll])

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    stopAll()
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

          <div className="mt-5 w-full max-w-md">
            <iframe
              ref={iframeRef}
              src="/sarra/index.html?shell=avatar"
              onLoad={() => {
                iframeReady.current = true
                iframeRef.current?.contentWindow?.postMessage({ type: 'sarra:lang', lang }, '*')
              }}
              title={t('coach.frameTitle')}
              allow="microphone"
              className="w-full h-[430px] rounded-2xl border border-teal-400/30 bg-[#0d1830] block"
            />
            <p className="mt-2 text-[10px] text-slate-500 leading-snug max-w-md">{t('coach.frameNote')}</p>
          </div>

          <p className="mt-4 text-slate-300 text-sm leading-7 max-w-xs">
            {t('coach.sub')}
          </p>

          {/* Contrôles voix */}
          <div className="mt-5 w-full max-w-xs space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-300">{t('coach.voiceLabel')}</span>
              <button role="switch" aria-checked={voiceOn} aria-label={t('coach.voiceLabel')} onClick={() => { setVoiceOn(v => !v); if (voiceOn) stopAll() }}
                      className={`w-11 h-6 rounded-full transition-colors relative ${voiceOn ? 'bg-teal-400' : 'bg-white/15'}`}>
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-[#0f1b2d] transition-all ${voiceOn ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
            {/* Langue de la voix — route la voix DANS l'iframe Sarra */}
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-300">{t('coach.langLabel')}</span>
              <div className="flex rounded-lg overflow-hidden border border-white/15 text-[11px] font-black">
                {(['fr', 'ar'] as VoiceLang[]).map(l => (
                  <button key={l} onClick={() => { setVoiceLangState(l); iframeRef.current?.contentWindow?.postMessage({ type: 'sarra:lang', lang: l }, '*') }} aria-pressed={voiceLangState === l}
                          className={`px-3 py-1.5 ${voiceLangState === l ? 'bg-amber-400 text-[#0f1b2d]' : 'text-slate-300 hover:bg-white/5'}`}>
                    {l === 'fr' ? 'FR 🇫🇷' : 'AR 🇹🇳'}
                  </button>
                ))}
              </div>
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
              <button onClick={() => { stopAll(); setMood('neutral') }}
                      title={t('coach.mute')} aria-label={t('coach.mute')}
                      className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-amber-300">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
              </button>
              <div>
                <div className="font-extrabold text-white text-sm">{t('coach.chatTitle')}</div>
                <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1.5">
                  <span aria-hidden>{mood === 'happy' ? '😄' : mood === 'thinking' ? '🤔' : mood === 'talking' ? '🗣️' : '🙂'}</span>
                  {t('coach.chatOnline')}
                </div>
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
