// ─────────────────────────────────────────────────────────────
// Coach IA bilingue — moteur d'intention FR/AR + analyse réelle
// des résultats (localStorage). 100% hors-ligne.
// ─────────────────────────────────────────────────────────────
import { COURSES } from '../data/courses'
import { THEMES, themeById, type ThemeId } from '../data/themes'
import { stats } from './storage'
import type { Lang } from '../i18n/strings'

export type CoachMood = 'neutral' | 'happy' | 'thinking' | 'talking'

export interface CoachReply {
  text: string
  mood: CoachMood
  suggestions: string[]
  link?: { to: string; label: string }
}

const KEYWORD_MAP: Array<[RegExp, ThemeId]> = [
  [/panneau|إشا?را|اشار|علامة|ألواح|لوح|signalisation/i, 'panneaux'],
  [/feu|ضوء|أضواء|اضواء|clignotant|فلاشر|phare|croisement|pleins/i, 'feux'],
  [/priorit|أولوية|اولية|يمين|droite|دوار|رون|rond/i, 'regles'],
  [/dépass|تجاوز|depassement/i, 'regles'],
  [/ceinture|حزام|teléphone|هاتف|كحول|alcool|مخالف|infraction|جريمة|خطية|amende|points/i, 'infractions'],
  [/moto|دراجة نارية|دراجات|خوذة|casque/i, 'motos'],
  [/camion|شاحنة|poids lourd|وزن ثقيل|مقطورة|remorque/i, 'lourds'],
  [/bus|حافلة|تاكسي|taxi|نقل عمومي/i, 'transport'],
  [/accident|حادث|إسعاف|اسعاف|secours|pl.s|نزيف|hémorrag/i, 'secours'],
  [/رخصة|permis|صنف ب|catégorie|تجديد|رصيد|نقاط/i, 'permis-b'],
]

const SUGGESTIONS: Record<Lang, string[]> = {
  fr: ['Analyse mes résultats', 'Quoi réviser ce soir ?', 'Comment se passe l’examen ?', 'Astuces anti-stress'],
  ar: ['حلّل نتائجي', 'شنوّة نراجع الليلة؟', 'كيفاش ينجّم الامتحان؟', 'نصائح ضد التوتر'],
}

function weakThemeReply(lang: Lang): CoachReply {
  const s = stats()
  if (!s.weakThemes.length) {
    return lang === 'ar'
      ? {
          text: 'لم تسجّل بعد أي سلسلة أجوبة، لذلك لا أستطيع تحديد نقط ضعفك بدقة. نصيحتي: ابدأ بالسلسلة رقم 1، ثم راجعني وأنا سأحدد لك الدروس المناسبة.',
          mood: 'thinking',
          suggestions: ['ابدأ السلسلة رقم 1', 'شوف الدروس المجانية', 'كيفاش ينجّم الامتحان؟'],
          link: { to: '/tests', label: 'ابدأ اختبارًا' },
        }
      : {
          text: 'Aucune série enregistrée pour l’instant, je ne peux pas encore cibler tes points faibles. Commence par la Série 1, puis reviens me voir : j’analyserai tes erreurs et je te ferai un plan sur mesure.',
          mood: 'thinking',
          suggestions: ['Lancer la Série 1', 'Voir les cours gratuits', 'Comment se passe l’examen ?'],
          link: { to: '/tests', label: 'Lancer un test' },
        }
  }
  const worst = s.weakThemes.slice(0, 2)
  const lines = worst.map(w => {
    const t = themeById(w.theme)
    const pct = Math.round(w.rate * 100)
    return `• ${t.title[lang]} — ${pct}% (${w.correct}/${w.total})`
  })
  const first = themeById(worst[0].theme)
  const course = COURSES.find(c => c.theme === first.id)!
  const rules = course.keyRules.slice(0, 2).map(r => r[lang]).join(' • ')
  return lang === 'ar'
    ? {
        text: `بناءً على محاولاتك السابقة، هذه نقط ضعفك:\n${lines.join('\n')}\n\nتوصيتي: ابدأ بدرس «${course.title.ar}» ثم حل سلسلة مؤقّتة. القواعد المفتاحية: ${rules}.`,
        mood: 'thinking',
        suggestions: [`راجع درس ${first.num}`, 'حل سلسلة أخرى', 'نصائح ليوم الامتحان'],
        link: { to: `/cours/${first.id}`, label: `راجع: ${first.title.ar}` },
      }
    : {
        text: `D’après tes tentatives, voici tes points faibles :\n${lines.join('\n')}\n\nMa recommandation : attaque le cours « ${course.title.fr} » puis refais une série chronométrée. Règles clés : ${rules}.`,
        mood: 'thinking',
        suggestions: [`Réviser le cours ${first.num}`, 'Refaire un test', 'Astuce pour le jour J'],
        link: { to: `/cours/${first.id}`, label: `Réviser : ${first.title.fr}` },
      }
}

function courseReply(theme: ThemeId, lang: Lang): CoachReply {
  const t = themeById(theme)
  const c = COURSES.find(x => x.theme === theme)!
  const rules = c.keyRules.map((r, i) => `${i + 1}. ${r[lang]}`).join('\n')
  return lang === 'ar'
    ? {
        text: `${c.intro.ar}\n\nالقواعد الأساسية:\n${rules}\n\nالدرس الكامل موجود في صفحة الدروس — أنصحك تقراه ثم تحل 10 أسئلة من نفس المحور.`,
        mood: 'talking',
        suggestions: ['شنوّة نراجع الليلة؟', 'حلّل نتائجي', 'كيفاش ينجّم الامتحان؟'],
        link: { to: `/cours/${theme}`, label: `افتح درس ${t.num}` },
      }
    : {
        text: `${c.intro.fr}\n\nRègles clés :\n${rules}\n\nLe cours complet est dans l’onglet Cours — je conseille de le lire puis de faire 10 questions du même axe.`,
        mood: 'talking',
        suggestions: ['Quoi réviser ce soir ?', 'Analyse mes résultats', 'Comment se passe l’examen ?'],
        link: { to: `/cours/${theme}`, label: `Ouvrir le cours ${t.num}` },
      }
}

export function coachReply(rawInput: string, lang: Lang = 'fr'): CoachReply {
  const input = rawInput.trim()
  const msg = input.toLowerCase()
  const ar = lang === 'ar'

  // Salutations
  if (/^(bonjour|salut|salam|slt|hello|ahla|صباح|مساء|أهلا|اهلا|مرحبا|سلام)/.test(msg)) {
    const s = stats()
    return ar
      ? {
          text: `أهلاً بيك في ELPERMIS! 🚗 أنا سرّة، مدرّبتك الذكية للكود التونسي.${s.totalAttempts > 0 ? ` عملت حتى الآن ${s.totalAttempts} محاولة بمعدل ${s.bestAvg.toFixed(1)}/30.` : ''} أقدر نشرحلك أي محور، نحلل نقط ضعفك من نتائجك، أو نحضّرك ليوم الامتحان. من وين نبدأ؟`,
          mood: 'happy',
          suggestions: SUGGESTIONS.ar,
        }
      : {
          text: `Bienvenue sur ELPERMIS ! 🚗 Moi c’est Sarra, ta coach IA pour le code tunisien.${s.totalAttempts > 0 ? ` Tu as déjà ${s.totalAttempts} tentative(s), moyenne ${s.bestAvg.toFixed(1)}/30.` : ''} Je peux t’expliquer n’importe quel axe, analyser tes erreurs ou te préparer pour le jour J. On commence par quoi ?`,
          mood: 'happy',
          suggestions: SUGGESTIONS.fr,
        }
  }

  // Analyse des résultats
  if (/(analys|result|score|erreur|faible|نقاط ضعفي|نتيجة|أخطائي|اخطائي|نقاطي|ضعفي|حلّل|حلل)/i.test(msg)) {
    return weakThemeReply(lang)
  }

  // Plan de révision
  if (/(révis|revision|quoi étudier|programme|planning|خطة|ماذا أذاكر|ماذا اذاكر|schedule|soir|الليلة|نراجع|مراجعة)/i.test(msg)) {
    const s = stats()
    const target = s.weakThemes[0]?.theme
    const ordered = target
      ? [target, ...THEMES.map(t => t.id).filter(id => id !== target)]
      : THEMES.map(t => t.id)
    const plan = ordered.slice(0, 4).map((id, i) => {
      const t = themeById(id)
      return `${i + 1}. ${t.title[lang]}`
    }).join('\n')
    return ar
      ? {
          text: `هاهو برنامج المراجعة تاعك لهذا المساء:\n${plan}\n\nطريقة المدرب: درس واحد (10 دقائق) ← 10 أسئلة من نفس المحور ← سجّل أخطاءك ← نراجعهم مع بعض باكر. كرر حتى توصل لـ 90% نجاح في كل محور.`,
          mood: 'thinking',
          suggestions: ['حلّل نتائجي', 'ابدأ اختبارًا', 'كيفاش ينجّم الامتحان؟'],
          link: { to: '/cours', label: 'شوف الدروس' },
        }
      : {
          text: `Voici ton programme pour ce soir :\n${plan}\n\nMéthode du coach : 1 cours (10 min) → 10 questions du thème → note tes erreurs → on les re-teste demain. Répète jusqu’à 90% de réussite par axe.`,
          mood: 'thinking',
          suggestions: ['Analyse mes résultats', 'Lancer un test', 'Comment se passe l’examen ?'],
          link: { to: '/cours', label: 'Voir les cours' },
        }
  }

  // Déroulé de l'examen
  if (/(réussir|réussite|seuil|24|30|examen|verdict|déroulé|الامتحان|ينجّم|تنجح|النجاح|يجاوب)/i.test(msg)) {
    return ar
      ? {
          text: 'الامتحان الرسمي فيه 30 سؤال مصوّر تجاوب عليهم في 30 دقيقة. للنجاح لازم تجيب 24/30 على الأقل — يعني أقصى حد 6 أخطاء.\n\nكيف تتمرن صح: سلسلتين كاملتين في الأسبوع مؤقتتين بـ 30 دقيقة، صحّح أخطاءك فورًا، وراجع الدروس الموافقة. عندما تنجح في 3 سلاسل متتالية بـ 25+، أنت جاهز بإذن الله.',
          mood: 'talking',
          suggestions: ['حلّل نتائجي', 'شنوّة نراجع الليلة؟', 'نصائح ضد التوتر'],
          link: { to: '/tests', label: 'تمرن الآن' },
        }
      : {
          text: 'L’examen officiel compte 30 questions en images, à traiter en 30 minutes. Il faut au moins 24/30 pour être admis — soit 6 fautes maximum.\n\nComment s’entraîner : deux séries complètes par semaine en 30 minutes chrono, correction immédiate, révision des cours liés aux erreurs. Quand tu enchaînes 3 séries à 25+, tu es prêt.',
          mood: 'talking',
          suggestions: ['Analyse mes résultats', 'Quoi réviser ce soir ?', 'Astuces anti-stress'],
          link: { to: '/tests', label: 'S’entraîner maintenant' },
        }
  }

  // Anti-stress / jour J
  if (/(stress|peur|anxie|confianc|jour j|anti-stress|توتر|خوف|ثقة|متحمس|قلق)/i.test(msg)) {
    return ar
      ? {
          text: 'يوم الامتحان: نم باكر، افطر خفيف، أوصل قبل الوقت بربع ساعة. في القاعة: تنفس 4-4-6 (شهيق 4 ثوانٍ، حبس 4، زفير 6)، اقرأ كل سؤال مرتين قبل الجواب. السؤال السهل الأول يبني ثقتك. إذا تعطلت في سؤال، تجاوزه وارجع له — كل الأسئلة لها نفس القيمة.\n\nوتذكّر: عملت مئات الأسئلة هنا، مخك يعرف شنوة يعمل.',
          mood: 'happy',
          suggestions: ['حلّل نتائجي', 'ابدأ اختبارًا', 'شنوّة نراجع الليلة؟'],
        }
      : {
          text: 'Le jour J : couche-toi tôt, petit déjeuner léger, sois sur place 15 minutes avant. Dans la salle : respire 4-4-6 (inspire 4 s, bloque 4 s, expire 6 s) et lis chaque question deux fois. La première question facile construit ta confiance. Bloqué sur une question ? Passe et reviens — toutes valent le même point.\n\nEt rappelle-toi : tu as déjà fait des centaines de questions ici, ton cerveau sait quoi faire.',
          mood: 'happy',
          suggestions: ['Analyse mes résultats', 'Lancer un test', 'Quoi réviser ce soir ?'],
        }
  }

  // Motivation
  if (/(motiv|décourag|fatig|يأس|محبط|تعب|courage|abandon)/i.test(msg)) {
    const s = stats()
    const extraAr = s.passed > 0 ? ` وأنت أصلاً نجحت في ${s.passed} محاولة — يعني قادر.` : ''
    const extraFr = s.passed > 0 ? ` Et tu as déjà réussi ${s.passed} série(s) — donc tu peux le faire.` : ''
    return ar
      ? {
          text: `الطريق للرخصة جبل، وكل سلسلة تحلّها تقربك من القمة.${extraAr} خذ 20 دقيقة يوميًا بتركيز كامل ولا تقارن روحك بأحد — التقدم الحقيقي يوم بيوم. توا، نقوم نحل سلسلة؟`,
          mood: 'happy',
          suggestions: ['ابدأ السلسلة رقم 1', 'حلّل نتائجي'],
          link: { to: '/tests', label: 'ابدأ اختبارًا' },
        }
      : {
          text: `La route vers le permis est une montagne, et chaque série te rapproche du sommet.${extraFr} Vingt minutes par jour, en pleine concentration, sans te comparer — le vrai progrès vient jour après jour. Alors, on enchaîne une série ?`,
          mood: 'happy',
          suggestions: ['Lancer la Série 1', 'Analyse mes résultats'],
          link: { to: '/tests', label: 'Commencer un test' },
        }
  }

  // Auto-école
  if (/(auto.?école|auto.?ecole|مدرسة|ecole de conduite|conduite accompagnée)/i.test(msg)) {
    return ar
      ? {
          text: 'تلقّى أقرب مدرسة قيادة ليك من صفحة «مدارس السياقة». عندنا حاليًا القائمة المعتمدة لولاية بن عروس (Auto École Tahar Bouhcine — هاتف: 24 105 309) والولايات الأخرى تُضاف تباعًا. تقدر تقترح مدرسة ديالك للإضافة.',
          mood: 'talking',
          suggestions: ['حلّل نتائجي', 'شوف الدروس المجانية'],
          link: { to: '/auto-ecole', label: 'شوف الدليل' },
        }
      : {
          text: 'Trouve l’auto-école la plus proche dans la page « Auto Écoles ». Nous avons actuellement la liste validée pour Ben Arous (Auto École Tahar Bouhcine — Tél : 24 105 309) ; les autres gouvernorats arrivent. Tu peux proposer ton école pour l’ajout.',
          mood: 'talking',
          suggestions: ['Analyse mes résultats', 'Voir les cours gratuits'],
          link: { to: '/auto-ecole', label: 'Voir l’annuaire' },
        }
  }

  // Présentation
  if (/(qui es|présentation|من أنت|من انت|elpermis|شنوة هذا|ما هو هذا|شنوة هي)/i.test(msg)) {
    return ar
      ? {
          text: 'ELPERMIS هي المنصة الأولى في تونس للكود المجاني على الإنترنت: دروس، 15 سلسلة امتحان (30 سؤال لكل واحدة) مطابقة للامتحان الرسمي، ونتائج محفوظة تبينلك وين تغلط. وأنا سرّة — المدرّبة الذكية تاعتك: نشرح، نحلل، ونحفزك حتى تنجح بـ 24/30 ولا أكثر.',
          mood: 'talking',
          suggestions: SUGGESTIONS.ar,
        }
      : {
          text: 'ELPERMIS est la plateforme tunisienne de référence pour le code gratuit en ligne : cours, 15 séries d’examen (30 questions chacune) au format officiel, et des résultats sauvegardés qui montrent où tu te trompes. Moi c’est Sarra, ta coach IA : j’explique, j’analyse et je te motive jusqu’à 24/30 — et plus.',
          mood: 'talking',
          suggestions: SUGGESTIONS.fr,
        }
  }

  // Correspondance thème/cours
  for (const [re, theme] of KEYWORD_MAP) {
    if (re.test(msg)) return courseReply(theme, lang)
  }

  // Demande générale sur les cours
  if (/(cours|درس|دروس|leçon|lecon)/i.test(msg)) {
    return ar
      ? {
          text: 'عندنا 9 دروس كاملة تغطي كامل محاور الكود التونسي: صنف ب، الجرائم والخطايا، الوزن الثقيل، الإسعافات، النقل العمومي، الدراجات النارية، الأضواء، الإشارات وقواعد الجولان. اختار أي درس وابدأ بيه.',
          mood: 'talking',
          suggestions: THEMES.slice(0, 3).map(t => `درس ${t.num}: ${t.subtitle.ar}`),
          link: { to: '/cours', label: 'شوف الدروس التسعة' },
        }
      : {
          text: 'Nous avons 9 cours complets couvrant tous les axes du code tunisien : catégorie B, infractions, poids lourds, premiers secours, transport public, motos, feux, panneaux et règles de circulation. Choisis un cours et lance-toi.',
          mood: 'talking',
          suggestions: THEMES.slice(0, 3).map(t => `Cours ${t.num} : ${t.subtitle.fr}`),
          link: { to: '/cours', label: 'Voir les 9 cours' },
        }
  }

  // Séries / tests
  if (/(série|serie|test|quiz|سلسلة|اختبار|تمرين)/i.test(msg)) {
    return ar
      ? {
          text: 'عندك 15 سلسلة، كل واحدة فيها 30 سؤال بنفس صيغ الامتحان الرسمي. نصيحتي: ابدا من السلسلة 1 بالترتيب. بعد كل سلسلة صحّح أخطاءك معاي.',
          mood: 'talking',
          suggestions: ['ابدأ السلسلة رقم 1', 'حلّل نتائجي'],
          link: { to: '/tests', label: 'اختار سلسلة' },
        }
      : {
          text: 'Tu as 15 séries de 30 questions, au format exact de l’examen officiel. Commence par la Série 1 dans l’ordre — et corrige chaque erreur avec moi après chaque série.',
          mood: 'talking',
          suggestions: ['Lancer la Série 1', 'Analyse mes résultats'],
          link: { to: '/tests', label: 'Choisir une série' },
        }
  }

  // Fallback
  return ar
    ? {
        text: 'لم أفهم طلبك بدقة، لكن أنا هنا باش نعاونك في:\n• شرح أي محور من محاور الكود (مثلاً: «اشرحلي الأولوية لليمين» أو «فسّرلي الإشارات»)\n• تحليل نتائجك ونقط ضعفك («حلّل نتائجي»)\n• خطة مراجعة («شنوّة نراجع الليلة؟»)\n• التحضير ليوم الامتحان («نصائح ضد التوتر»)',
        mood: 'neutral',
        suggestions: SUGGESTIONS.ar,
      }
    : {
        text: 'Je n’ai pas bien compris, mais je peux t’aider à :\n• Expliquer n’importe quel axe du code (ex. « explique la priorité à droite »)\n• Analyser tes résultats et tes points faibles (« analyse mes résultats »)\n• Construire un plan de révision (« quoi réviser ce soir ? »)\n• Te préparer mentalement pour le jour J (« astuces anti-stress »)',
        mood: 'neutral',
        suggestions: SUGGESTIONS.fr,
      }
}
