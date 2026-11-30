// ─────────────────────────────────────────────────────────────
// المدرّب الرقمي — Claude Code style rule-engine coach brain.
// Cerveau de l'avatar coach : compréhension d'intention (FR/AR),
// analyse réelle des résultats (localStorage) et réponses
// pédagogiques bâties sur la même base de connaissances que les cours.
// ─────────────────────────────────────────────────────────────
import { COURSES } from '../data/courses'
import { THEMES, themeById, type ThemeId } from '../data/themes'
import { stats } from './storage'

export type CoachMood = 'neutral' | 'happy' | 'thinking' | 'talking'

export interface CoachReply {
  text: string
  mood: CoachMood
  suggestions: string[]
  link?: { to: string; label: string }
}

const KEYWORD_MAP: Array<[RegExp, ThemeId]> = [
  [/panneau|إشار|اشار|علامة|ألواح|لوح/i, 'panneaux'],
  [/feu|ضوء|أضواء|اضواء|clignotant|فلاشر|phare|ضوء التقابل/i, 'feux'],
  [/priorit|أولوية|اولية|يمين|droite|دوار|رون|rond/i, 'regles'],
  [/تجاوز|dépass/i, 'regles'],
  [/ceinture|حزام|teléphone|هاتف|كحول|alcool|مخالف|infraction|جريمة|خطية/i, 'infractions'],
  [/moto|دراجة نارية|دراجات|خوذة|casque|خوذة/i, 'motos'],
  [/camion|شاحنة|poids lourd|وزن ثقيل|مقطورة|remorque/i, 'lourds'],
  [/bus|حافلة|تاكسي|taxi|نقل عمومي|حافلات/i, 'transport'],
  [/accident|حادث|إسعاف|اسعاف|secours|pl.s|فاقد الوعي|نزيف/i, 'secours'],
  [/رخصة|permis|صنف ب|catégorie|تجديد|رصيد/i, 'permis-b'],
]

const DEFAULT_SUGGESTIONS = [
  'Analyse mes résultats',
  'Quoi réviser ce soir ?',
  'Comment se passe l\'examen ?',
  'Donne-moi des astuces anti-stress',
]

function weakThemeReply(): CoachReply {
  const s = stats()
  if (!s.weakThemes.length) {
    return {
      text: "لم تسجّل بعد أي سلسلة أجوبة، لذلك لا أستطيع تحديد نقط ضعفك بدقة. نصيحتي: ابدأ بالسلسلة رقم 1، وراجع بعدها النتيجة وأنا سأحدد لك الدروس المناسبة.\n\nJe n'ai pas encore de données : commence par la Série 1, et je ciblerai tes points faibles automatiquement.",
      mood: 'thinking',
      suggestions: ['Lancer la Série 1', 'Voir les cours gratuits', 'Comment se passe l\'examen ?'],
      link: { to: '/tests', label: 'Lancer un test' },
    }
  }
  const worst = s.weakThemes.slice(0, 2)
  const lines = worst.map(w => {
    const t = themeById(w.theme)
    const pct = Math.round(w.rate * 100)
    return `• ${t.title} — ${pct}% (${w.correct}/${w.total})`
  })
  const first = themeById(worst[0].theme)
  const course = COURSES.find(c => c.theme === first.id)!
  return {
    text: `بناءً على محاولاتك السابقة، هذه نقط ضعفك:\n${lines.join('\n')}\n\nRecommendation : attaque le cours « ${course.title} » puis refais une série chronométrée. Les règles clés : ${course.keyRules.slice(0, 2).join(' • ')}.`,
    mood: 'thinking',
    suggestions: [`Réviser le cours ${first.num}`, 'Refaire un test', 'Astuce pour le jour J'],
    link: { to: `/cours/${first.id}`, label: `Réviser : ${first.title}` },
  }
}

function courseReply(theme: ThemeId): CoachReply {
  const t = themeById(theme)
  const c = COURSES.find(x => x.theme === theme)!
  return {
    text: `${c.intro}\n\nالقواعد الأساسية :\n${c.keyRules.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n\nLe cours complet est dans l'onglet Cours — je conseille de le lire puis de faire 10 questions du même thème.`,
    mood: 'talking',
    suggestions: ['Quoi réviser ce soir ?', 'Analyse mes résultats', 'Comment se passe l\'examen ?'],
    link: { to: `/cours/${theme}`, label: `Ouvrir le cours ${t.num}` },
  }
}

export function coachReply(rawInput: string): CoachReply {
  const input = rawInput.trim()
  const msg = input.toLowerCase()

  // Salutations
  if (/^(bonjour|salut|salam|slt|hello|ahla|wa|صباح|مساء|أهلا|اهلا)\b/.test(msg) || /^(bonjour|salut|salam)/.test(msg)) {
    const s = stats()
    const extra = s.totalAttempts > 0
      ? `Vous avez déjà fait ${s.totalAttempts} tentative(s) avec une moyenne de ${s.bestAvg.toFixed(1)}/30. `
      : ''
    return {
      text: `أهلاً بيك في ELPERMIS! 🚗 أنا أمين، مدرّبك الذكي للكود التونسي. ${extra}أقدر تشرحلي أي موضوع، نحللك نقط ضعفك من نتائجك، أو نحضّرلك لنهار الامتحان. من وين نبدأ؟`,
      mood: 'happy',
      suggestions: DEFAULT_SUGGESTIONS,
    }
  }

  // Analyse des résultats
  if (/(analys|result|score|erreur|faible|ضعفي|نتيجة|أخطائي|اخطائي|نقاطي)/i.test(msg)) {
    return weakThemeReply()
  }

  // Plan de révision
  if (/(révis|revision|quoi étudier|programme|planning|خطة|ماذا أذاكر|ماذا اذاكر|schedule|soir)/i.test(msg)) {
    const s = stats()
    const target = s.weakThemes[0]?.theme
    const ordered = target
      ? [target, ...THEMES.map(t => t.id).filter(id => id !== target)]
      : THEMES.map(t => t.id)
    const plan = ordered.slice(0, 4).map((id, i) => {
      const t = themeById(id)
      return `${i + 1}. ${t.title} (${t.subtitle})`
    }).join('\n')
    return {
      text: `هاهو برنامج المراجعة تاعك لهذا المساء:\n${plan}\n\nMéthode du coach : 1 cours (10 min) → 10 questions du thème → note tes erreurs → je te les re-teste demain. Répète jusqu'à 90% de réussite par thème.`,
      mood: 'thinking',
      suggestions: ['Analyse mes résultats', 'Lancer un test', 'Comment se passe l\'examen ?'],
      link: { to: '/cours', label: 'Voir les cours' },
    }
  }

  // Seuil de réussite / déroulé de l'examen
  if (/(réussir|réussite|seuil|24|30|examen|verdict|déroulé|كيفية الامتحان|الامتحان)/i.test(msg)) {
    return {
      text: "الامتحان الرسمي فيه 30 سؤال مصور يجاوب عليهم في 30 دقيقة. للنجاح لازم تجيب 24/30 على الأقل — يعني أقصى حد 6 أخطاء.\n\nكيف تتمرن صح: سلسلتين كاملتين في الأسبوع مؤقتتين بـ 30 دقيقة، صحح أخطاءك فورًا، وراجع الدروس الموافقة للأخطاء. عندما تنجز 3 سلاسل متتالية بـ 25+، أنت جاهز بإذن الله.",
      mood: 'talking',
      suggestions: ['Analyse mes résultats', 'Quoi réviser ce soir ?', 'Donne-moi des astuces anti-stress'],
      link: { to: '/tests', label: 'S\'entraîner maintenant' },
    }
  }

  // Anti-stress / jour J
  if (/(stress|peur|anxie|confianc|jour j|anti-stress|توتر|خوف|ثقة|متحمس|قلق)/i.test(msg)) {
    return {
      text: "يوم الامتحان: نم باكر، افطر خفيف، أوصل قبل الوقت بربع ساعة. في القاعة: تنفس 4-4-6 (شهيق 4 ثوانٍ، حبس 4، زفير 6)، واقرأ كل سؤال مرتين قبل الجواب. السؤال الأول السهل يبني ثقتك. إذا تعطلت في سؤال، تجاوزه ورجع له — كل سؤال له نفس الأهمية.\n\nEt rappelle-toi : tu as déjà fait des centaines de questions ici, ton cerveau sait déjà quoi faire.",
      mood: 'happy',
      suggestions: ['Analyse mes résultats', 'Lancer un test', 'Quoi réviser ce soir ?'],
    }
  }

  // Motivation
  if (/(motiv|décourag|fatig|يأس|محبط|تعب|courage|abandon)/i.test(msg)) {
    const s = stats()
    const extra = s.passed > 0
      ? ` وأنت أصلاً نجحت في ${s.passed} محاولة — يعني قادر.`
      : ''
    return {
      text: `الطريق للرخصة جبل، وكل سلسلة تحلّها تقربك من القمة.${extra} خذ 20 دقيقة يوميًا بتركيز كامل ولا تقارن روحك بأحد. التقدم الحقيقي يجي يوم بيوم. توا يا صاحبي، نقوم نحل سلسلة ونوري روحك؟`,
      mood: 'happy',
      suggestions: ['Lancer la Série 1', 'Analyse mes résultats'],
      link: { to: '/tests', label: 'Commencer un test' },
    }
  }

  // Auto-école
  if (/(auto.?école|auto.?ecole|مدرسة|ecole de conduite|conduite accompagnée)/i.test(msg)) {
    return {
      text: "تلوقي أقرب مدرسة قيادة ليك من صفحة «Auto Écoles». عندنا حاليًا القائمة المعتمدة لولاية بن عروس (Auto École Tahar Bouhcine — Tél: 24 105 309) والولايات الأخرى تُضاف تباعًا. تقدر تقترح مدرسة ديالك للإضافة.",
      mood: 'talking',
      suggestions: ['Analyse mes résultats', 'Voir les cours gratuits'],
      link: { to: '/auto-ecole', label: 'Voir l\'annuaire' },
    }
  }

  // Présentation
  if (/(qui es|présente|présentation|من أنت|من انت|elpermis|شنوة هذا)/i.test(msg)) {
    return {
      text: "ELPERMIS هي المنصة الأولى في تونس للكود المجاني على الإنترنت: دروس، 15 سلسلة امتحان (30 سؤال لكل واحدة) مطابقة للامتحان الرسمي، ونتائج محفوظة تبينلك وين تغلط. وأنا أمين — المدرب الذكي تاعك: نشرح، نحلل، ونحفزك حتى تنجح بـ 24/30 ولا أكثر.",
      mood: 'talking',
      suggestions: DEFAULT_SUGGESTIONS,
    }
  }

  // Correspondance directe à un thème/cours
  for (const [re, theme] of KEYWORD_MAP) {
    if (re.test(msg)) return courseReply(theme)
  }

  // طلب عام عن الكورسات
  if (/(cours|درس|دروس|leçon)/i.test(msg)) {
    return {
      text: "عندنا 9 دروس كاملة تغطي كامل محاور الكود التونسي: صنف ب، الجرائم والخطايا، الوزن الثقيل، الإسعافات، النقل العمومي، الدراجات النارية، الأضواء، الإشارات وقواعد الجولان. اختار أي درس وابدأ بيه.",
      mood: 'talking',
      suggestions: THEMES.slice(0, 3).map(t => `درس ${t.num}: ${t.subtitle}`),
      link: { to: '/cours', label: 'Voir les 9 cours' },
    }
  }

  // Série/test
  if (/(série|serie|test|quiz|سلسلة|اختبار|تمرين)/i.test(msg)) {
    return {
      text: "عندك 15 سلسلة، كل وحدة فيها 30 سؤال بنفس صيغ الامتحان الرسمي. نصيحتي: ابدا من السلسلة 1 بالترتيب، وإلا خلي أنا نختارلك عشوائي واحد. بعد كل سلسلة صحح أخطاءك معاي.",
      mood: 'talking',
      suggestions: ['Lancer la Série 1', 'Analyse mes résultats'],
      link: { to: '/tests', label: 'Choisir une série' },
    }
  }

  // Fallback
  return {
    text: `لم أفهم طلبك بدقة، لكن أنا هنا باش نعاونك في:\n• شرح أي محور من محاور الكود (مثلاً: «فسرلي الأولوية لليمين» أو «اشرح الإشارات»)\n• تحليل نتائجك ونقط ضعفك («analyse mes résultats»)\n• خطة مراجعة («quoi réviser ce soir»)\n• التحضير النفسي ليوم الامتحان («astuces anti-stress»)`,
    mood: 'neutral',
    suggestions: DEFAULT_SUGGESTIONS,
  }
}
