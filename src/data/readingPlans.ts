import { BibleLanguage } from '../types/bible';

export type ReadingPlanIcon = 'feather' | 'book' | 'compass' | 'sun';

export interface ReadingPlanDay {
  day: number;
  bookId: string;
  chapter: number;
  verse?: number;
  focus: Record<BibleLanguage, string>;
}

export interface ReadingPlan {
  id: string;
  icon: ReadingPlanIcon;
  title: Record<BibleLanguage, string>;
  description: Record<BibleLanguage, string>;
  days: ReadingPlanDay[];
}

const JOHN_CHAPTER_FOCUSES: Array<Record<BibleLanguage, string>> = [
  {
    es: 'El Verbo hecho carne y los primeros discípulos',
    en: 'The Word made flesh and the first disciples',
    pt: 'O Verbo se fez carne e os primeiros discípulos',
    ar: 'الكلمة صار جسداً والتلاميذ الأوائل',
    zh: '道成肉身与首批门徒',
  },
  {
    es: 'Las bodas de Caná y el celo por el templo',
    en: 'The wedding at Cana and cleansing the temple',
    pt: 'As bodas de Caná e o zelo pelo templo',
    ar: 'عرس قانا وتطهير الهيكل',
    zh: '迦拿婚宴与洁净圣殿',
  },
  {
    es: 'Encuentro nocturno con Nicodemo y el amor de Dios',
    en: 'Night conversation with Nicodemus and God’s love',
    pt: 'Encontro noturno com Nicodemos e o amor de Deus',
    ar: 'اللقاء الليلي مع نيقوديموس ومحبة الله',
    zh: '夜访尼哥底母与神爱世人',
  },
  {
    es: 'Agua viva junto al pozo en Samaria',
    en: 'Living water at the well in Samaria',
    pt: 'Água viva junto ao poço em Samaria',
    ar: 'الماء الحي عند بئر السامرة',
    zh: '撒马利亚井旁的活水',
  },
  {
    es: 'Sanidad junto al estanque de Betesda',
    en: 'Healing at the pool of Bethesda',
    pt: 'Cura junto ao tanque de Betesda',
    ar: 'الشفاء عند بركة بيت حسدا',
    zh: '毕士大池旁的医治',
  },
  {
    es: 'El pan de vida y la alimentación de la multitud',
    en: 'The Bread of Life and feeding the five thousand',
    pt: 'O Pão da Vida e a multiplicação dos pães',
    ar: 'خبز الحياة وإشباع الجموع',
    zh: '生命之粮与五饼二鱼',
  },
  {
    es: 'Ríos de agua viva en la Fiesta de los Tabernáculos',
    en: 'Rivers of living water at the Festival of Tabernacles',
    pt: 'Rios de água viva na Festa dos Tabernáculos',
    ar: 'أنهار ماء حي في عيد المظال',
    zh: '住棚节中活水的江河',
  },
  {
    es: 'La luz del mundo y la verdad que hace libre',
    en: 'The Light of the World and the truth that sets free',
    pt: 'A Luz do Mundo e a verdade que liberta',
    ar: 'نور العالم والحق الذي يحرر',
    zh: '世界的光与使人自由的真理',
  },
  {
    es: 'Vista restaurada al ciego de nacimiento',
    en: 'Sight restored to the man born blind',
    pt: 'Visão restaurada ao cego de nascença',
    ar: 'رد البصر للأعمى منذ ولادته',
    zh: '医治生来瞎眼的人',
  },
  {
    es: 'El buen pastor conoce a sus ovejas',
    en: 'The Good Shepherd knows His sheep',
    pt: 'O Bom Pastor conhece as suas ovelhas',
    ar: 'الراعي الصالح يعرف خرافه',
    zh: '好牧人认识自己的羊',
  },
  {
    es: 'La resurrección de Lázaro y la compasión de Jesús',
    en: 'The raising of Lazarus and Jesus’ compassion',
    pt: 'A ressurreição de Lázaro e a compaixão de Jesus',
    ar: 'إقامة لعازر وحنان يسوع',
    zh: '拉撒路复活与主的怜悯',
  },
  {
    es: 'La unción en Betania y la entrada en Jerusalén',
    en: 'Anointing at Bethany and entry into Jerusalem',
    pt: 'A unção em Betânia e a entrada em Jerusalém',
    ar: 'الطيب في بيت عنيا والدخول إلى أورشليم',
    zh: '伯大尼膏主与荣入圣城',
  },
  {
    es: 'El lavado de pies y el mandamiento del amor',
    en: 'Washing the disciples’ feet and the command to love',
    pt: 'O lava-pés e o mandamento do amor',
    ar: 'غسل الأرجل ووصية المحبة الجديدة',
    zh: '替门徒洗脚与相爱的新命令',
  },
  {
    es: 'El camino, la verdad, la vida y la paz prometida',
    en: 'The Way, the Truth, the Life, and promised peace',
    pt: 'O caminho, a verdade, a vida e a paz prometida',
    ar: 'الطريق والحق والحياة والسلام الموعود',
    zh: '道路真理生命与应许的平安',
  },
  {
    es: 'La vid verdadera y permanecer en su amor',
    en: 'The True Vine and remaining in His love',
    pt: 'A videira verdadeira e permanecer no seu amor',
    ar: 'الكرمة الحقيقية والثبات في محبته',
    zh: '真葡萄树与常在主爱中',
  },
  {
    es: 'El Consolador y la tristeza convertida en gozo',
    en: 'The Helper and sorrow turned into lasting joy',
    pt: 'O Consolador e a tristeza transformada em alegria',
    ar: 'المعزي وتحوّل الحزن إلى فرح',
    zh: '保惠师与忧愁变为喜乐',
  },
  {
    es: 'La oración de Jesús por la unidad de los creyentes',
    en: 'Jesus’ prayer for unity and protection',
    pt: 'A oração de Jesus pela unidade dos discípulos',
    ar: 'صلاة يسوع من أجل وحدة المؤمنين',
    zh: '耶稣为门徒合一与保守的祷告',
  },
  {
    es: 'En el huerto y ante Pilato',
    en: 'In the garden and standing before Pilate',
    pt: 'No jardim e diante de Pilatos',
    ar: 'في البستان وأمام بيلاطس',
    zh: '客西马尼园与彼拉多前受审',
  },
  {
    es: 'La cruz y las palabras «Consumado es»',
    en: 'The cross and the words “It is finished”',
    pt: 'A cruz e as palavras "Está consumado"',
    ar: 'الصليب وكلمات «قد أُكمل»',
    zh: '十字架与“成了”的宣告',
  },
  {
    es: 'La tumba vacía y la mañana de resurrección',
    en: 'The empty tomb and resurrection morning',
    pt: 'O túmulo vazio e a manhã da ressurreição',
    ar: 'القبر الفارغ وصباح القيامة',
    zh: '空坟墓与复活的清晨',
  },
  {
    es: 'Desayuno en la orilla y restauración de Pedro',
    en: 'Breakfast by the sea and restoring Peter',
    pt: 'Café na praia e a restauração de Pedro',
    ar: 'الإفطار على الشاطئ واستعادة بطرس',
    zh: '提比哩亚海边与坚固彼得',
  },
];

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'psalms-peace-7',
    icon: 'feather',
    title: {
      es: 'Salmos de paz en 7 días',
      en: '7 Days of Peace in Psalms',
      pt: 'Salmos de paz em 7 dias',
      ar: 'مزامير السلام في 7 أيام',
      zh: '7 天诗篇平安之旅',
    },
    description: {
      es: 'Una semana de salmos clásicos para aquietar la mente y descansar en la presencia de Dios.',
      en: 'One calm week of classic psalms to quiet your mind and rest in God’s care.',
      pt: 'Uma semana de salmos clássicos para acalmar a mente e descansar no cuidado de Deus.',
      ar: 'أسبوع هادئ من المزامير الكلاسيكية لطمأنة القلب والراحة في رعاية الله.',
      zh: '精选七篇经典诗篇，在一周内沉淀心灵、重寻安稳。',
    },
    days: [
      {
        day: 1,
        bookId: 'PSA',
        chapter: 23,
        focus: {
          es: 'El Señor es mi pastor; nada me faltará',
          en: 'The Lord is my shepherd; I shall not want',
          pt: 'O Senhor é o meu pastor; nada me faltará',
          ar: 'الرب راعيّ فلا يعوزني شيء',
          zh: '耶和华是我的牧者，我必不至缺乏',
        },
      },
      {
        day: 2,
        bookId: 'PSA',
        chapter: 91,
        focus: {
          es: 'Refugio seguro bajo la sombra del Altísimo',
          en: 'Safe refuge under the shadow of the Almighty',
          pt: 'Refúgio seguro sob a sombra do Altíssimo',
          ar: 'ملجأ آمن في ظل القدير',
          zh: '住在至高者隐密处的安稳庇护',
        },
      },
      {
        day: 3,
        bookId: 'PSA',
        chapter: 121,
        focus: {
          es: 'Alzaré mis ojos a los montes: el que te guarda no duerme',
          en: 'Lift your eyes to the hills: He who watches over you never sleeps',
          pt: 'Elevo os olhos para os montes: quem te guarda não dorme',
          ar: 'أرفع عينيّ إلى الجبال: حافظك لا ينعس',
          zh: '向山举目：保护你的必不打盹',
        },
      },
      {
        day: 4,
        bookId: 'PSA',
        chapter: 46,
        focus: {
          es: 'Estad quietos: Dios es nuestro amparo en medio del caos',
          en: 'Be still: God is our refuge even when the earth shakes',
          pt: 'Aquietai-vos: Deus é o nosso refúgio em meio ao caos',
          ar: 'كفّوا واعلموا: الله لنا ملجأ وقوة',
          zh: '你们要休息：动荡中的避难所与力量',
        },
      },
      {
        day: 5,
        bookId: 'PSA',
        chapter: 27,
        focus: {
          es: 'El Señor es mi luz y mi salvación: confianza frente al temor',
          en: 'The Lord is my light and salvation: courage against fear',
          pt: 'O Senhor é a minha luz e salvação: confiança diante do medo',
          ar: 'الرب نوري وخلاصي: ثقة في وجه الخوف',
          zh: '耶和华是我的亮光：胜过畏惧的信心',
        },
      },
      {
        day: 6,
        bookId: 'PSA',
        chapter: 103,
        focus: {
          es: 'Gratitud, perdón y compasión que renuevan el alma',
          en: 'Gratitude, forgiveness, and compassion that renew the soul',
          pt: 'Gratidão, perdão e compaixão que renovam a alma',
          ar: 'شكر ومغفرة ورأفة تجدد النفس',
          zh: '数算恩典、赦免与慈爱的颂赞',
        },
      },
      {
        day: 7,
        bookId: 'PSA',
        chapter: 139,
        focus: {
          es: 'Conocido, amado y acompañado a dondequiera que vayas',
          en: 'Deeply known, loved, and accompanied wherever you go',
          pt: 'Conhecido, amado e acompanhado aonde quer que você vá',
          ar: 'معروف ومحبوب ومرافق أينما ذهبت',
          zh: '被全然认识、环绕与引导的同在',
        },
      },
    ],
  },
  {
    id: 'john-21',
    icon: 'book',
    title: {
      es: 'Evangelio de Juan en 21 días',
      en: 'Gospel of John in 21 Days',
      pt: 'Evangelho de João em 21 dias',
      ar: 'إنجيل يوحنا في 21 يوماً',
      zh: '21 天读完约翰福音',
    },
    description: {
      es: 'Un capítulo al día para recorrer de principio a fin la vida, señales y palabras de Jesús.',
      en: 'One chapter a day walking from start to finish through the life, signs, and words of Jesus.',
      pt: 'Um capítulo por dia para percorrer do início ao fim a vida, sinais e palavras de Jesus.',
      ar: 'إصحاح واحد يومياً لتتبع حياة يسوع وآياته وكلماته من البداية إلى النهاية.',
      zh: '每天一章，从头到尾细读耶稣的生平、神迹与教导。',
    },
    days: JOHN_CHAPTER_FOCUSES.map((focus, index) => ({
      day: index + 1,
      bookId: 'JHN',
      chapter: index + 1,
      focus,
    })),
  },
  {
    id: 'proverbs-wisdom-7',
    icon: 'compass',
    title: {
      es: 'Sabiduría diaria en 7 días',
      en: '7 Days of Everyday Wisdom',
      pt: 'Sabedoria diária em 7 dias',
      ar: 'حكمة يومية في 7 أيام',
      zh: '7 天箴言日常智慧',
    },
    description: {
      es: 'Siete capítulos clave de Proverbios sobre decisiones, palabras sabias, familia y carácter.',
      en: 'Seven foundational chapters of Proverbs on wise choices, gentle words, family, and character.',
      pt: 'Sete capítulos essenciais de Provérbios sobre decisões, palavras sábias, família e caráter.',
      ar: 'سبعة إصحاحات مختارة من الأمثال حول القرارات والكلام الحكيم والأسرة.',
      zh: '七章精选箴言，涵盖抉择、言语、家庭与品格的实用智慧。',
    },
    days: [
      {
        day: 1,
        bookId: 'PRO',
        chapter: 1,
        focus: {
          es: 'El principio de la sabiduría y escuchar buen consejo',
          en: 'The beginning of wisdom and listening to good counsel',
          pt: 'O princípio da sabedoria e ouvir bons conselhos',
          ar: 'رأس الحكمة والإصغاء للمشورة الصالحة',
          zh: '智慧的开端与倾听良言',
        },
      },
      {
        day: 2,
        bookId: 'PRO',
        chapter: 3,
        focus: {
          es: 'Confiar de todo corazón y caminar en dirección clara',
          en: 'Trusting wholeheartedly and walking a steady path',
          pt: 'Confiar de todo coração e andar em direção segura',
          ar: 'التوكل من كل القلب والسير في طريق مستقيم',
          zh: '专心仰赖主并得着指引',
        },
      },
      {
        day: 3,
        bookId: 'PRO',
        chapter: 4,
        focus: {
          es: 'Sobre toda cosa guardada, cuida tu corazón',
          en: 'Above all else, guard your heart',
          pt: 'Acima de tudo, guarda o teu coração',
          ar: 'فوق كل تحفظ احفظ قلبك',
          zh: '保守你心胜过保守一切',
        },
      },
      {
        day: 4,
        bookId: 'PRO',
        chapter: 15,
        focus: {
          es: 'La respuesta suave y el poder de nuestras palabras',
          en: 'A gentle answer and the quiet power of our words',
          pt: 'A resposta branda e o poder das nossas palavras',
          ar: 'الجواب اللين وقوة الكلمات الطيبة',
          zh: '柔和的回答与言语的力量',
        },
      },
      {
        day: 5,
        bookId: 'PRO',
        chapter: 16,
        focus: {
          es: 'Planes humanos, humildad y paz en las decisiones',
          en: 'Human plans, humility, and peace in decisions',
          pt: 'Planos humanos, humildade e paz nas decisões',
          ar: 'تدبير الإنسان والتواضع في القرارات',
          zh: '筹算、谦卑与稳妥的脚步',
        },
      },
      {
        day: 6,
        bookId: 'PRO',
        chapter: 22,
        focus: {
          es: 'Integridad, generosidad y crianza con propósito',
          en: 'Integrity, generosity, and guiding the next generation',
          pt: 'Integridade, generosidade e educar com propósito',
          ar: 'النزاهة والكرم وتربية الأجيال بحكمة',
          zh: '美名、慷慨与教养下一代',
        },
      },
      {
        day: 7,
        bookId: 'PRO',
        chapter: 31,
        focus: {
          es: 'Justicia para el vulnerable y el valor del trabajo noble',
          en: 'Speaking up for the vulnerable and the dignity of noble work',
          pt: 'Justiça pelo vulnerável e o valor do trabalho nobre',
          ar: 'إنصاف الضعيف وقيمة العمل النبيل',
          zh: '为弱者发声与殷勤良善的生活',
        },
      },
    ],
  },
  {
    id: 'hope-nt-10',
    icon: 'sun',
    title: {
      es: 'Sermón del Monte y Esperanza (10 días)',
      en: 'Sermon on the Mount & Hope (10 Days)',
      pt: 'Sermão do Monte e Esperança (10 dias)',
      ar: 'الموعظة على الجبل والرجاء (10 أيام)',
      zh: '登山宝训与盼望（10 天）',
    },
    description: {
      es: 'Diez capítulos esenciales del Nuevo Testamento sobre paz, amor, fe firme y vida práctica.',
      en: 'Ten essential New Testament chapters on peace, love, steady faith, and practical living.',
      pt: 'Dez capítulos essenciais do Novo Testamento sobre paz, amor, fé firme e vida prática.',
      ar: 'عشرة إصحاحات أساسية من العهد الجديد حول السلام والمحبة والإيمان العملي.',
      zh: '十章新约核心篇章，涵盖平安、爱、信心与实践生活。',
    },
    days: [
      {
        day: 1,
        bookId: 'MAT',
        chapter: 5,
        focus: {
          es: 'Las Bienaventuranzas y ser sal y luz',
          en: 'The Beatitudes and being salt and light',
          pt: 'As Bem-aventuranças e ser sal e luz',
          ar: 'التطويبات وكوننا ملحاً ونوراً للعالم',
          zh: '八福与作世上的盐和光',
        },
      },
      {
        day: 2,
        bookId: 'MAT',
        chapter: 6,
        focus: {
          es: 'El Padre Nuestro y vivir sin afán excesivo',
          en: 'The Lord’s Prayer and freedom from anxious worry',
          pt: 'O Pai Nosso e viver livre da ansiedade',
          ar: 'الصلاة الربانية والتحرر من القلق',
          zh: '主祷文与不为明天忧虑',
        },
      },
      {
        day: 3,
        bookId: 'MAT',
        chapter: 7,
        focus: {
          es: 'Edificar la vida sobre la roca firme',
          en: 'Building your life on solid rock',
          pt: 'Edificar a vida sobre a rocha firme',
          ar: 'بناء الحياة على الصخر الثابت',
          zh: '将生命建造在稳固磐石上',
        },
      },
      {
        day: 4,
        bookId: 'ROM',
        chapter: 8,
        focus: {
          es: 'Nada podrá separarnos del amor de Dios',
          en: 'Nothing can separate us from the love of God',
          pt: 'Nada poderá nos separar do amor de Deus',
          ar: 'لا شيء يفصلنا عن محبة الله',
          zh: '没有任何事能使我们与神的爱隔绝',
        },
      },
      {
        day: 5,
        bookId: 'ROM',
        chapter: 12,
        focus: {
          es: 'Renovar la mente y vencer el mal con el bien',
          en: 'Renewing the mind and overcoming evil with good',
          pt: 'Renovar a mente e vencer o mal com o bem',
          ar: 'تجديد الذهن وغلبة الشر بالخير',
          zh: '心意更新变化与以善胜恶',
        },
      },
      {
        day: 6,
        bookId: '1CO',
        chapter: 13,
        focus: {
          es: 'El himno del amor paciente y verdadero',
          en: 'The hymn of patient, enduring love',
          pt: 'O hino do amor paciente e verdadeiro',
          ar: 'نشيد المحبة الصبورة والحقيقية',
          zh: '爱的真谛与恒久忍耐',
        },
      },
      {
        day: 7,
        bookId: 'PHP',
        chapter: 4,
        focus: {
          es: 'Gozo, oración sin ansiedad y paz que guarda el corazón',
          en: 'Joy, prayer without worry, and peace that guards your heart',
          pt: 'Alegria, oração sem ansiedade e paz que guarda o coração',
          ar: 'الفرح والصلاة بلا قلق والسلام الذي يحفظ القلب',
          zh: '靠主喜乐、交托忧虑与保守心灵的平安',
        },
      },
      {
        day: 8,
        bookId: 'EPH',
        chapter: 6,
        focus: {
          es: 'Fortaleza interior y firmeza en tiempos de prueba',
          en: 'Inner strength and standing firm in testing times',
          pt: 'Força interior e firmeza em tempos de prova',
          ar: 'القوة الداخلية والثبات في أوقات الاختبار',
          zh: '穿戴全副军装与刚强站立',
        },
      },
      {
        day: 9,
        bookId: 'JAS',
        chapter: 1,
        focus: {
          es: 'Perseverancia, pedir sabiduría y poner la fe en acción',
          en: 'Perseverance, asking for wisdom, and putting faith into action',
          pt: 'Perseverança, pedir sabedoria e colocar a fé em prática',
          ar: 'الثبات وطلب الحكمة ووضع الإيمان موضع العمل',
          zh: '忍耐、求智慧与行道于日常',
        },
      },
      {
        day: 10,
        bookId: 'HEB',
        chapter: 11,
        focus: {
          es: 'Testigos de la fe a lo largo de la historia bíblica',
          en: 'Witnesses of faith across biblical history',
          pt: 'Testemunhas da fé ao longo da história bíblica',
          ar: 'شهود الإيمان عبر التاريخ الكتابي',
          zh: '历代信心见证人的长卷',
        },
      },
    ],
  },
];

export const READING_PLANS_BY_ID: Record<string, ReadingPlan> = Object.fromEntries(
  READING_PLANS.map((plan) => [plan.id, plan])
);
