// ─────────────────────────────────────────────────────────────
// ELPERMIS — Les 9 cours officiels (bilingue FR/AR, contenu original)
// ─────────────────────────────────────────────────────────────
import { loc, type Loc } from '../lib/loc'
import type { ThemeId } from './themes'

export interface Course {
  theme: ThemeId
  title: Loc
  readingMinutes: number
  intro: Loc
  points: Loc[]
  keyRules: Loc[]
}

const C = (
  theme: ThemeId,
  titleFr: string, titleAr: string,
  readingMinutes: number,
  introFr: string, introAr: string,
  pointsFr: string[], pointsAr: string[],
  rulesFr: string[], rulesAr: string[],
): Course => ({
  theme,
  readingMinutes,
  title: loc(titleFr, titleAr),
  intro: loc(introFr, introAr),
  points: pointsFr.map((fr, i) => loc(fr, pointsAr[i])),
  keyRules: rulesFr.map((fr, i) => loc(fr, rulesAr[i])),
})

export const COURSES: Course[] = [
  C('permis-b',
    'Permis de conduire catégorie B', 'رخصة سياقة من صنف ب',
    6,
    'La catégorie B est le permis de la voiture particulière : elle autorise la conduite de véhicules destinés au transport de personnes ou de marchandises dont le poids total en charge n’excède pas 3 500 kg, avec jusqu’à 8 places assises hors conducteur, et l’attelage d’une remorque de 750 kg maximum.',
    'صنف ب هو رخصة السيارة الخاصة: يسمح بسياقة عربات نقل الأشخاص أو البضائع التي لا يتجاوز وزنها الجملي المرخص فيه وهي محملة 3500 كغ، وتتسع لـ 8 مقاعد دون مقعد السائق، مع إمكانية ربط مجرورة لا يفوق وزنها الجملي 750 كغ.',
    [
      'La catégorie B est délivrée dès 18 ans ; avant 20 ans, seules les voitures particulières de 6 places maximum sont autorisées.',
      'Validité : tous les 10 ans jusqu’à 60 ans, tous les 5 ans de 60 à 76 ans, tous les 3 ans ensuite.',
      'Chaque renouvellement exige un certificat médical attestant l’aptitude à la conduite.',
      'Attelage d’une remorque ≤ 750 kg sans formalité, ou d’une remorque dont le PTAC n’excède pas le poids à vide du véhicule tracteur.',
      'Le permis à points retire progressivement des points à chaque infraction ; zéro point = retrait du permis.',
    ],
    [
      'يُسلَّم صنف ب ابتداءً من 18 سنة، ويقتصر على السيارات الخاصة ذات 6 مقاعد كحد أقصى قبل بلوغ 20 سنة.',
      'صلاحية الرخصة: كل 10 سنوات قبل 60 سنة، وكل 5 سنوات بين 60 و76 سنة، وكل 3 سنوات بعدها.',
      'كل تجديد يتطلب شهادة طبية تثبت سلامة السائق من موانع السياقة.',
      'صنف ب يخوّل ربط مجرورة ≤ 750 كغ دون رصيد خاص، أو بما لا يفوق وزن الجرّارة فارغة.',
      'منظومة الرصيد: كل مخالفة تُنقص رصيد نقاطك، ونفاد الرصيد يعني سحب الرخصة.',
    ],
    [
      '18 ans minimum, 6 places max avant 20 ans',
      '3 500 kg PTAC maximum en charge',
      'Certificat médical à chaque renouvellement',
    ],
    [
      '18 سنة الحد الأدنى، و6 مقاعد كحد أقصى قبل 20 سنة',
      '3500 كغ الوزن الجملي الأقصى وهي محمّلة',
      'شهادة طبية مع كل تجديد',
    ]),

  C('infractions',
    'Le conducteur et les infractions au code de la route', 'السائق وجرائم الجولان',
    7,
    'Le code de la route n’est pas un droit absolu mais une responsabilité : la loi tunisienne distingue contraventions et délits, et prévoit pour chacun amendes, retraits de points — jusqu’à la saisie du véhicule ou au retrait définitif du permis.',
    'الجولان ليس حقًا مطلقًا بل مسؤولية: القانون التونسي يميز بين المخالفات البسيطة والجنح، ويُرتّب لكل منها خطية وإنقاص رصيد وقد تصل إلى حجز المركبة أو السحب النهائي للرخصة.',
    [
      'Alcool : la limite est de 0,5 g/l de sang ; sanctions renforcées pour les conducteurs professionnels.',
      'Téléphone tenu en main au volant : infraction autonome, indépendamment de tout accident.',
      'Feu rouge grillé : délit — lourde amende, retrait de points important, retrait possible.',
      'Vitesse en agglomération : 50 km/h ; tout dépassement grave majore l’amende.',
      'Fuir un barrage : délit pénal bien au-delà d’une contravention routière.',
      'Non-assistance à personne en danger : délit pénal autonome.',
    ],
    [
      'القيادة تحت تأثير الكحول: الحد الأقصى 0.5 غ/ل من الدم، وتشدد العقوبات على السائقين المحترفين.',
      'استعمال الهاتف باليد أثناء السياقة مخالفة مستقلة عن أي حادث قد ينتج عنها.',
      'تجاوز الإشارة الحمراء جنحة تستوجب خطية ثقيلة وإنقاص رصيد هامًا وسحبًا محتملًا.',
      'السرعة داخل العمران 50 كم/س؛ كل تجاوز جسيم للسرعة يُضاعف الخطية.',
      'الفرار من حاجز أمني جنحة جنائية تتجاوز بكثير خطية المرور العادية.',
      'عدم المساعدة لشخص في خطر جريمة مستقلة يعاقب عليها القانون.',
    ],
    [
      'Alcool : 0,5 g/l maximum',
      'Téléphone en main = amende + points',
      'Feu rouge = délit, pas simple contravention',
    ],
    [
      'الكحول: 0.5 غ/ل كحد أقصى',
      'الهاتف محمولًا = خطية + إنقاص رصيد',
      'الحمراء = جنحة، لا مخالفة عادية',
    ]),

  C('lourds',
    'Les véhicules de poids lourds', 'عربات الوزن الثقيل',
    6,
    'Le poids lourd est directement responsable de la sécurité de toute la route : sa masse, son inertie et ses distances de freinage imposent des règles particulières, à son conducteur comme aux voitures qui l’entourent.',
    'الوزن الثقيل مسؤول مباشر عن سلامة الطريق كلها: كتلته وقصوره الذاتي ومسافات فرملته تفرض قواعد خاصة على قائده وعلى من يحيط به من السيارات.',
    [
      'Catégorie C : marchandises de plus de 3 500 kg ; catégorie D : autocars de plus de 8 passagers.',
      'Les angles morts d’un camion sont vastes : bannissez tout roulage contre ses flancs ou son arrière.',
      'Le camion tient obligatoirement la voie de droite sur autoroute et facilite les dépassements.',
      'Distance latérale de dépassement : 1 m en agglomération, 1,5 m hors agglomération — davantage pour les deux-roues.',
      'Les convois exceptionnels ne se dépassent que dans des conditions de sécurité totales.',
      'Avant de descendre d’une remorque : en prise + frein à main + cales sur terrain incliné.',
    ],
    [
      'صنف ج للعربات الثقيلة لنقل البضائع فوق 3500 كغ، وصنف د للحافلات فوق 8 ركاب.',
      'النقاط العمياء حول الشاحنة واسعة: تجاوز الالتصاق الجانبي والخلفي ممنوع حفاظًا على حياتك.',
      'الشاحنة ملزمة بالتزام المسلك الأيمن على الطرق السيارة وتسهيل التجاوز للعربات الأسرع.',
      'مسافة الأمان الجانبية عند التجاوز: 1 م داخل العمران و1.5 م خارجه، وتزدوج أمام الدراجات.',
      'الحمولات الاستثنائية تُتجاوز ضمن الحق التام ودون حرج أو تقليص لمسافات الأمان.',
      'قبل الإقلاع أو النزول من مقطورة: تعشيق + مكابح يد + تأمين الوضعية على السطح المائل.',
    ],
    [
      'C = marchandises lourdes, D = autocars',
      'Angles morts : restez loin des flancs et de l’arrière',
      'Voie de droite obligatoire sur autoroute',
    ],
    [
      'صنف ج للبضائع الثقيلة، صنف د للحافلات',
      'النقطة العمياء: ابتعد عن جوانب ومؤخرة الشاحنة',
      'المسلك الأيمن إلزامي للشاحنات',
    ]),

  C('secours',
    'Les accidents de la route et les premiers secours', 'حوادث المرور والإسعافات الأولية',
    8,
    'Les premières minutes après un accident conditionnent la vie des blessés. Tout conducteur est tenu, par la loi et par la morale, de maîtriser le triptyque : Protection – Alerte – Secours.',
    'أول دقائق بعد حادث تحدد حياة المصابين. كل سائق مطالب قانونيًا وأخلاقيًا بإتقان ثلاثية الحماية–التنبيه–الإسعاف قبل وصول النجدة.',
    [
      'Protection d’abord : arrêt en sécurité, feux de détresse, triangle (30 m en agglomération, 50–150 m ailleurs).',
      'Alerte ensuite : composez le 190 (Protection civile/secours), 197 (Police), 193 (Garde nationale) avec un lieu précis.',
      'Ne retirez un casque de moto que si la victime ne peut respirer ou détresse, avec maintien du cou.',
      'Victime inconsciente qui respire : mise en PLS. Ne donnez jamais à boire ni à manger.',
      'Hémorragie grave : compression directe et continue ; le garrot est réservé aux secours.',
      'Incendie : éloignez tout le monde et appelez les secours ; n’ouvrez jamais un capot en feu.',
    ],
    [
      'الحماية أولًا: توقف بأمان، شغل الفلاشر، وضع مثلث التحذير (30 م داخل العمران، 50–150 م خارجه).',
      'التنبيه ثانيًا: اتصل بـ 190 (الحماية المدنية/الإسعاف) و197 (الأمن) و193 (الحرس الوطني) مع تحديد الموقع بدقة.',
      'لا تُنزع خوذة الدراجة إلا عند تعذر التنفس أو ضرورة قصوى مع تثبيت الرأس والعنق.',
      'فاقد الوعي ويتنفس: وضعية جانبية ممتدة (PLS). لا تعطِ أبدًا طعامًا أو شرابًا لمصاب.',
      'النزيف الحاد: ضغط مباشر وثابت على الجرح؛ لا عاصبة إلا بقرار طبي.',
      'الحرائق: أبعد الجميع واتصل بالنجدة؛ لا فتح غطاء محرك مشتعل.',
    ],
    [
      '190 / 197 / 193 : numéros d’urgence',
      'Protection → Alerte → Secours',
      'PLS pour tout inconscient qui respire',
    ],
    [
      '190 / 197 / 193 أرقام النجدة',
      'الحماية ← التنبيه ← الإسعاف',
      'PLS لكل فاقد وعي يتنفس',
    ]),

  C('transport',
    'Le transport public de personnes', 'النقل العمومي للأشخاص',
    6,
    'Le transport de personnes à titre onéreux est une profession réglementée : des conditions du permis aux règles de sécurité pour les passagers — monter, descendre, circuler —, la responsabilité du conducteur professionnel dépasse celle du simple conducteur.',
    'نقل الأشخاص بأجر مهنة منظمة: من شروط الرخصة إلى سلامة الركاب في الصعود والنزول والسير، مسؤوليات السائق المحترف أوسع من السائق العادي.',
    [
      'Catégorie D : transport de plus de 8 passagers (autocars), 21 ans minimum.',
      'Avant le départ : vérifiez la montée/descente de tous et la visibilité arrière avant de fermer les portes.',
      'Taxi/VTC sans autorisation d’exploitation : saisie du véhicule.',
      'Ouverture des portes en marche : interdite absolument.',
      'Ceinture obligatoire à toute place équipée ; les cars scolaires exigent une vigilance maximale.',
      'Véhicules d’intervention (ambulance, pompiers, police) : priorité absolue en mission.',
    ],
    [
      'صنف د يخص عربات نقل الأشخاص لأكثر من 8 ركاب (حافلات) مع حد أدنى 21 سنة.',
      'قبل الإقلاع: تحقق من صعود ونزول الجميع ومن الرؤية الخلفية قبل إغلاق الأبواب.',
      'المركبة المستعملة للنقل بأجر (تاكسي) تتطلب رخصة استغلال، ومزاولتها دونها تستوجب حجز المركبة.',
      'فتح الأبواب أثناء السير ممنوع منعًا قاطعًا.',
      'حزام الأمان إلزامي في كل مقعد مجهز، وحافلات المدارس تتطلب أقصى درجات الانتباه.',
      'مركبات التدخل (إسعاف/إطفاء/أمن) لها أولوية مطلقة أثناء أداء المهمة.',
    ],
    [
      'D : plus de 8 passagers, dès 21 ans',
      'Portes fermées avant le départ',
      'Vérifier les passagers avant de partir',
    ],
    [
      'صنف د: أكثر من 8 ركاب، من 21 سنة',
      'لا فتح للأبواب أثناء السير',
      'التحقق من الركاب قبل الإقلاع',
    ]),

  C('motos',
    'Les motocycles', 'الدراجات النارية',
    6,
    'La moto est le moyen le plus rapide et le moins protégé : le code la traite par la visibilité du conducteur et par la protection de la tête et des membres à chaque trajet, aussi court soit-il.',
    'الدراجة النارية أسرع وسيلة وأضعف حماية؛ قانونها يقوم على مرئية السائق وعلى حماية الرأس والأطراف في كل رحلة مهما قصرت.',
    [
      'Permis A1 (légères) dès 16 ans ; permis A (puissantes) dès 18 ans avec formation spécifique.',
      'Casque homologué obligatoire pour conducteur et passager — le sangler fait partie de la règle.',
      'Un seul passager sur le siège prévu, avec repose-pieds.',
      'Se ranger sur le côté de la file rend la moto visible des voitures ; le filtrage entre files n’est pas reconnu.',
      'Feux allumés de jour fortement recommandés.',
      'Sol mouillé ou sablonneux : douceur au freinage et à la direction, vitesse réduite.',
    ],
    [
      'صنف أ1 (خفيفة) من 16 سنة وصنف أ (قوية) من 18 سنة مع تكوين خاص.',
      'الخوذة المعتمدة إلزامية للسائق والراكب، وربطها بشكل صحيح جزء من المخالفة.',
      'راكب واحد فقط في المقعد المخصص مع مسندين للقدمين.',
      'التموضع في حافة المسلك يجعل الدراجة مرئية للسيارات؛ الالتزام بالترتيب المروري ممنوع تجاوزه.',
      'الأضواء المضاءة نهارًا موصى بها بشدة لزيادة المرئية.',
      'الأرضية الرملية أو المبللة: ميوعة في المكابح والتوجيه وسرعة هادئة.',
    ],
    [
      'Casque obligatoire pour pilote et passager',
      'Un seul passager + repose-pieds',
      'Le filtrage entre files n’existe pas juridiquement',
    ],
    [
      'خوذة إلزامية للسائق والراكب',
      'راكب واحد فقط + مسند قدمين',
      'لا وجود قانونيًا للتسلل بين المسلكين',
    ]),

  C('feux',
    'Les feux de la voiture', 'أضواء السيارة',
    7,
    'Les feux sont le langage du véhicule : ils annoncent votre présence et vos intentions. Maîtriser quel feu utiliser, quand, fait la différence entre une conduite sûre et une nuit pénible pour les autres.',
    'الأضواء لغة المركبة: تُعلن عن حضورك ونواياك. إتقان متى تستعمل كل ضوء هو الفرق بين قيادة آمنة وليلة مرهقة للغير.',
    [
      'Feux de croisement : de nuit en agglomération, le soir, en croisement, et sous la pluie/le brouillard.',
      'Feux de route : hors agglomération uniquement, sans véhicule en face ni derrière.',
      'Rebasculez en feux de croisement à ~150 m du véhicule en face.',
      'Feux de brouillard arrière : visibilité quasi nulle uniquement ; en usage normal, c’est de l’éblouissement interdit.',
      'Feux de détresse : arrêt d’urgence ou danger imminent — ne remplacent jamais les clignotants.',
      'Plaque arrière éclairée la nuit ; feu de marche arrière blanc.',
    ],
    [
      'ضوء التقابل (croisement): داخل العمران ليلًا، وعند تقابل عربة، وفي المطر والضباب مع المصابيح الأمامية.',
      'ضوء الطريق (pleins phares): خارج العمران فقط ودون عربات قادمة أو متبعة.',
      'خفض الأضواء عند 150 مترًا تقريبًا من العربة القادمة.',
      'مصابيح الضباب الخلفية للرؤية شبه المعدومة فقط؛ إضاءتها في الظروف العادية إبهار ممنوع.',
      'الفلاشر للتوقف الطارئ أو خطر وشيك، وليس بديلًا عن إشارات التغيير العادية.',
      'لوحة التسجيل الخلفية مضاءة ليلًا، وضوء الرجوع إلى الخلف أبيض.',
    ],
    [
      'Croisement : ville la nuit et en croisement',
      'Route : hors agglomération, personne en face',
      'Brouillard arrière = visibilité nulle uniquement',
    ],
    [
      'Croisement: عمران ليلًا وتقابل',
      'Pleins phares: خارج العمران بلا عربات قادمة',
      'ضباب خلفي = رؤية شبه معدومة فقط',
    ]),

  C('panneaux',
    'La signalisation routière', 'إشارات المرور',
    8,
    'Les panneaux lisent le monde avant que la route ne parle : leur forme, leur couleur et leur emplacement racontent toute l’histoire. Maîtriser la lecture des panneaux rapporte des points entiers à l’examen.',
    'الألواح تقرأ العالم قبل أن تتكلم الطريق: شكلها ولونها وموضعها يروي القصة كاملة. إتقان قراءة الألواح يرفع درجة الكود بنقاط كاملة.',
    [
      'Triangle = danger ou cession de passage : cédez le passage et le passage à niveau en sont les plus importants.',
      'Rond à bord rouge = interdiction : vitesse, dépassement, stationnement, sens interdit (disque rouge à barre blanche).',
      'Rond bleu = obligation (voie imposée) ou indication (arrêt, parking).',
      'Carré/rectangle bleu = indication : passage piétons, parking, directions.',
      'Hiérarchie en cas de conflit : agent > feux > panneaux > règle générale (priorité à droite).',
      'Les panneaux à liseré rouge interdisent, les ronds bleus obligent, les panonceaux blancs organisent.',
    ],
    [
      'المثلث = خطر أو إعطاء حق المرور: أهمها cédez le passage ومعبر القطار.',
      'الدائرة بحافة حمراء = منع: سرعة، تجاوز، وقوف، دخول (sens interdit القرص الأحمر بخط أبيض).',
      'الدائرة الزرقاء = إلزام (مسلك إجباري) أو إرشاد (موقف).',
      'المستطيل/المربع الأزرق = إعلام وإرشاد: معبر راجلين، موقف، اتجاهات.',
      'الترتيب عند التعارض: شرطي المرور > الإشارات الضوئية > الألواح > القاعدة العامة (أولوية اليمين).',
      'الألواح ذات الحواشي الحمراء الدائرية تحظر، والزرقاء المستديرة تلزم، واللوحية البيضاء تنظّم.',
    ],
    [
      'Triangle rouge = prudence / cession',
      'Rond rouge = interdiction',
      'Stop = arrêt total, même sur route vide',
    ],
    [
      'مثلث أحمر = حذر/تنازل',
      'دائرة حمراء = منع',
      'التوقف الإجباري (Stop) = وقوف كامل حتى في طريق فارغة',
    ]),

  C('regles',
    'Les règles de circulation', 'قواعد الجولان',
    8,
    'Les règles de circulation sont le langage commun de tous les conducteurs : priorités, distances, vitesses et dépassements — la base de chaque situation sur la route.',
    'قواعد الجولان هي اللغة المشتركة بين كل السائقين: الأولويات، المسافات، السرعات، والتجاوز — أساس كل موقف على الطريق.',
    [
      'Priorité à droite : la règle générale aux intersections non régulées.',
      'Règle des 2 secondes : distance = vitesse/10 × 6 (en mètres).',
      'Rond-point : la priorité est à ceux qui sont déjà dans l’anneau ; celui qui entre attend.',
      'Dépassement exclusivement par la gauche, après vérification voie libre + clignotant + angle mort.',
      'Vitesses : 50 km/h en agglomération, 90 km/h hors agglomération, 110 km/h sur autoroute.',
      'Passage piétons sans feux : arrêt obligatoire si un piéton est engagé ou sur le point de l’être.',
    ],
    [
      'أولوية اليمين هي القاعدة العامة في التقاطعات غير المؤمنة وغير المضيئة.',
      'قاعدة الثانيتين: اترك مسافة زمنية تعادل ثانيتين (السرعة/10 × 6 بالمتر).',
      'داخل الدوار: الأولوية للعربات داخل الدوار؛ الانتظار عند الدخول إجباري.',
      'التجاوز من اليسار حصريًا وبعد التأكد من خلو المسلك والرؤية والإشارات المسبقة.',
      'السرعات: 50 كم/س داخل العمران، 90 كم/س خارجه، 110 كم/س على الطريق السيارة.',
      'معبر الراجلين دون ضوء: الأولوية المطلقة للمارين، والتوقف إجباري لإتمام عبورهم.',
    ],
    [
      'Priorité à droite sans signal',
      '2 secondes entre toi et la voiture devant',
      'Dépassement par la gauche, toujours',
    ],
    [
      'أولوية اليمين عند غياب أي إشارة',
      'ثانيتان بينك وبين العربة الأمامية',
      'التجاوز من اليسار دائمًا',
    ]),
]

export const courseByTheme = (theme: ThemeId) => COURSES.find(c => c.theme === theme)!
