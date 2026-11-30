import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { coachReply, type CoachMood } from '../lib/coach'
import { speak, stopSpeak, listen, speechSupported, setVoiceLang, type VoiceLang } from '../lib/speech'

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
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [mood, setMood] = useState<CoachMood>('neutral')
  const [speaking, setSpeaking] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [lang, setLang] = useState<VoiceLang>('fr')
  const [listening, setListening] = useState(false)
  const [micSupported, setMicSupported] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setVoiceLang(lang) }, [lang])
  useEffect(() => {
    const SR = (window as unknown as Record<string, unknown>).SpeechRecognition
      ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    setMicSupported(Boolean(SR))
  }, [])

  const pushCoach = useCallback((rawInput: string) => {
    const reply = coachReply(rawInput)
    setMessages(m => [...m, { id: nextId(), role: 'coach', text: reply.text, link: reply.link, suggestions: reply.suggestions }])
    if (voiceOn && speechSupported()) {
      setMood('talking')
      speak(reply.text, {
        onStart: () => { setSpeaking(true); setMood('talking') },
        onEnd: () => { setSpeaking(false); setMood(reply.mood) },
      })
    } else {
      setMood(reply.mood)
    }
  }, [voiceOn])

  // Salutation d'ouverture — sous StrictMode l'effet est monté deux fois :
  // le cleanup du premier passage annule son timer, le second le rejoue.
  useEffect(() => {
    const t = window.setTimeout(() => pushCoach('bonjour'), 600)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-scroll
  useEffect(() => {
    const el = chatRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  // Cleanup synthèse vocale
  useEffect(() => () => stopSpeak(), [])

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
            <span className="w-2 h-2 rounded-full bg-teal-300 animate-pulse" /> Avatar Coach IA
          </div>

          <div className="mt-6">
            <Avatar mood={mood} speaking={speaking} size={190} />
          </div>

          <p className="rtl mt-4 text-slate-300 text-sm leading-7 max-w-xs">
            اسألني أي حاجة على كود السياقة: نشرح، نحلل أخطاءك من نتائجك، ونحضّرك ليوم الامتحان.
          </p>

          {/* Contrôles voix */}
          <div className="mt-5 w-full max-w-xs space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-300">🔊 صوت الكوتش</span>
              <button role="switch" aria-checked={voiceOn} onClick={() => { setVoiceOn(v => !v); if (voiceOn) stopSpeak() }}
                      className={`w-11 h-6 rounded-full transition-colors relative ${voiceOn ? 'bg-teal-400' : 'bg-white/15'}`}>
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-[#0f1b2d] transition-all ${voiceOn ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-300">🌐 لغة الصوت</span>
              <div className="flex rounded-lg overflow-hidden border border-white/15 text-[11px] font-black">
                {(['fr', 'ar'] as VoiceLang[]).map(l => (
                  <button key={l} onClick={() => setLang(l)}
                          className={`px-3 py-1.5 ${lang === l ? 'bg-amber-400 text-[#0f1b2d]' : 'text-slate-300 hover:bg-white/5'}`}>
                    {l === 'fr' ? 'FR 🇫🇷' : 'AR 🇹🇳'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* قدرات */}
          <div className="mt-6 text-left w-full max-w-xs">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">يقدر يعاونك في</div>
            <ul className="mt-2 text-xs text-slate-400 space-y-1.5">
              <li>✓ شرح أي محور من محاور الكود التسعة</li>
              <li>✓ تحليل نتائجك الحقيقية وتحديد نقط ضعفك</li>
              <li>✓ خطة مراجعة شخصية وربط مباشر بالدروس</li>
              <li>✓ التحضير النفسي ليوم الامتحان</li>
            </ul>
          </div>
        </aside>

        {/* ══════════ CONVERSATION ══════════ */}
        <section className="lg:col-span-3 rounded-3xl border border-white/10 bg-[#0b1524] flex flex-col h-[78vh] min-h-[540px] overflow-hidden">
          <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <div className="flex items-center gap-3">
              <button onClick={() => { stopSpeak(); setSpeaking(false); setMood('neutral') }}
                      title="إيقاف الصوت" className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-amber-300" aria-label="إيقاف الصوت">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
              </button>
              <div>
                <div className="font-extrabold text-white text-sm">محادثة مع Coach Amine</div>
                <div className="text-[10px] text-emerald-400 font-bold">● en ligne — يرد فورًا</div>
              </div>
            </div>
            {!speechSupported() && <span className="text-[10px] text-amber-400/80">المتصفح لا يدعم الصوت — الرسائل نصية فقط</span>}
          </header>

          {/* Messages */}
          <div ref={chatRef} className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4" aria-live="polite">
            {messages.map(m => (
              <div key={m.id} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {m.role === 'coach' && (
                  <img src="/img/avatar-neutral.png" alt="" className="w-8 h-8 rounded-full object-cover border border-teal-400/40 shrink-0 mt-1" />
                )}
                <div className={`max-w-[82%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-amber-400 text-[#241a02] rounded-tr-sm font-semibold'
                    : 'bg-white/[0.06] border border-white/10 text-slate-100 rounded-tl-sm'
                }`} dir="auto">
                  {m.text}
                  {m.link && (
                    <Link to={m.link.to} className="mt-2 inline-flex items-center gap-1 text-amber-400 font-bold hover:underline">
                      {m.link.label} ←
                    </Link>
                  )}
                  {m.role === 'coach' && m.suggestions && m.suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5" dir="ltr">
                      {m.suggestions.map(s => (
                        <button key={s} onClick={() => send(s)}
                                className="text-[11px] px-2.5 py-1.5 rounded-full border border-teal-400/40 text-teal-300 hover:bg-teal-400/10 transition-colors">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {speaking && (
              <div className="text-[10px] text-teal-300/80 pl-11 flex items-center gap-2">
                <span className="eq-bar" style={{ height: 10 }} /><span className="eq-bar" style={{ height: 14 }} /><span className="eq-bar" style={{ height: 8 }} />
                Coach Amine يتكلم…
              </div>
            )}
          </div>

          {/* Saisie */}
          <form onSubmit={e => { e.preventDefault(); send(input) }} className="border-t border-white/10 p-3 flex items-center gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={listening ? 'نستمع ليك… اتكلم!' : 'اكتب سؤالك… مثال: اشرحلي قاعدة الأولوية لليمين'}
              dir="auto"
              aria-label="رسالتك للكوتش"
              className="flex-1 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
            {micSupported && (
              <button type="button" onClick={toggleMic} aria-pressed={listening}
                      aria-label={listening ? 'إيقاف الاستماع' : 'تحدث بصوتك'}
                      className={`p-3 rounded-xl border transition-all ${listening ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse' : 'border-white/15 text-slate-300 hover:text-amber-300 hover:border-amber-400/50'}`}>
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 19v3" />
                </svg>
              </button>
            )}
            <button type="submit" aria-label="أرسل"
                    className="p-3 rounded-xl bg-amber-400 text-[#0f1b2d] hover:bg-amber-300 transition-colors">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden><path d="M3.4 20.4l17.5-7.5a1 1 0 0 0 0-1.9L3.4 3.6a1 1 0 0 0-1.3 1.3L4.9 10 12 12l-7.1 2-2.8 5.1a1 1 0 0 0 1.3 1.3z"/></svg>
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
