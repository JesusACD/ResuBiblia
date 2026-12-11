import { BibleLanguage } from '../types/bible';

export type LifeTopicIcon =
  | 'feather'
  | 'shield'
  | 'heart'
  | 'sun'
  | 'flame'
  | 'compass'
  | 'anchor'
  | 'users'
  | 'sparkles'
  | 'leaf'
  | 'clock'
  | 'hand-heart';

export interface TopicPassage {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  why: Record<BibleLanguage, string>;
}

export interface LifeTopic {
  id: string;
  icon: LifeTopicIcon;
  title: Record<BibleLanguage, string>;
  subtitle: Record<BibleLanguage, string>;
  keywords: string[];
  passages: TopicPassage[];
}

export const LIFE_TOPICS: LifeTopic[] = [
  {
    id: 'anxiety',
    icon: 'feather',
    title: {
      es: 'Ansiedad y paz',
      en: 'Anxiety & Peace',
      pt: 'Ansiedade e paz',
      ar: 'القلق والسلام',
      zh: '焦虑与平安',
    },
    subtitle: {
      es: 'Cuando la mente no descansa y buscas calma interior',
      en: 'When your mind feels overwhelmed and you long for calm',
      pt: 'Quando a mente não descansa e você busca calma interior',
      ar: 'عندما يثقل القلق ذهنك وتبحث عن السكينة',
      zh: '当思绪纷乱不安，渴望内心平静之时',
    },
    keywords: [
      'ansiedad',
      'estres',
      'preocupacion',
      'nervios',
      'paz',
      'calma',
      'tranquilidad',
      'insomnio',
      'agobio',
      'descanso',
      'anxiety',
      'stress',
      'worry',
      'peace',
      'calm',
      'rest',
      'overwhelmed',
      'ansiedade',
      'estresse',
      'preocupacao',
      'قلق',
      'سلام',
      'توتر',
      'طمأنينة',
      '焦虑',
      '平安',
      '压力',
      '担忧',
    ],
    passages: [
      {
        bookId: 'PHP',
        chapter: 4,
        verse: 6,
        endVerse: 7,
        why: {
          es: 'Entregar las preocupaciones en oración para recibir paz que cuida la mente.',
          en: 'Bring every worry in prayer and receive peace that guards your heart.',
          pt: 'Entregar as preocupações em oração para receber a paz que guarda a mente.',
          ar: 'تسليم الهموم في الصلاة لنيل سلام يحفظ القلب والفكر.',
          zh: '藉着祷告交托忧虑，领受保守心怀意念的平安。',
        },
      },
      {
        bookId: 'MAT',
        chapter: 11,
        verse: 28,
        endVerse: 30,
        why: {
          es: 'Invitación directa al descanso cuando las cargas del día pesan demasiado.',
          en: 'An invitation to rest when life’s burdens feel too heavy.',
          pt: 'Um convite ao descanso quando o peso do dia parece grande demais.',
          ar: 'دعوة للراحة عندما تثقل أعباء الحياة كاهلك.',
          zh: '当重担沉重之时，得享真正的安息。',
        },
      },
      {
        bookId: '1PE',
        chapter: 5,
        verse: 7,
        why: {
          es: 'Recordatorio sencillo de depositar toda ansiedad porque Dios cuida de ti.',
          en: 'A simple reminder to cast all anxiety because you are cared for.',
          pt: 'Lembrete simples de lançar toda ansiedade porque Deus cuida de você.',
          ar: 'تذكير بسيط بإلقاء كل هم لأن الله يعتني بك.',
          zh: '将一切忧虑卸下，因他时刻顾念你。',
        },
      },
      {
        bookId: 'JHN',
        chapter: 14,
        verse: 27,
        why: {
          es: 'Una paz distinta a la del mundo para no dejarte dominar por la angustia.',
          en: 'A deep peace unlike the world’s so your heart need not be troubled.',
          pt: 'Uma paz diferente da do mundo para o coração não se perturbar.',
          ar: 'سلام عميق يختلف عن سلام العالم فلا يضطرب قلبك.',
          zh: '超越世界的平安，使心里不再忧愁胆怯。',
        },
      },
    ],
  },
  {
    id: 'fear',
    icon: 'shield',
    title: {
      es: 'Miedo y protección',
      en: 'Fear & Protection',
      pt: 'Medo e proteção',
      ar: 'الخوف والحماية',
      zh: '恐惧与保护',
    },
    subtitle: {
      es: 'Palabras de valor y amparo frente a la incertidumbre',
      en: 'Words of courage and shelter in uncertain moments',
      pt: 'Palavras de coragem e abrigo diante da incerteza',
      ar: 'كلمات شجاعة وحماية في أوقات عدم اليقين',
      zh: '在未知与畏惧中得着勇气与庇护',
    },
    keywords: [
      'miedo',
      'temor',
      'panico',
      'proteccion',
      'seguridad',
      'valiente',
      'valor',
      'incertidumbre',
      'peligro',
      'fear',
      'afraid',
      'scared',
      'protection',
      'courage',
      'safety',
      'medo',
      'protecao',
      'coragem',
      'خوف',
      'حماية',
      'أمان',
      'شجاعة',
      '恐惧',
      '害怕',
      '保护',
      '勇气',
    ],
    passages: [
      {
        bookId: 'ISA',
        chapter: 41,
        verse: 10,
        why: {
          es: 'Promesa de compañía, fortaleza y sostén en medio del temor.',
          en: 'A promise of presence, strength, and steady support in fear.',
          pt: 'Promessa de companhia, força e sustento em meio ao medo.',
          ar: 'وعد بالحضور والقوة والسند وسط الخوف.',
          zh: '不要害怕，应许同在、坚固与扶持。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 23,
        verse: 1,
        endVerse: 4,
        why: {
          es: 'Incluso en el valle más oscuro no caminas solo.',
          en: 'Even through the darkest valley, you do not walk alone.',
          pt: 'Mesmo no vale mais escuro, você não caminha sozinho.',
          ar: 'حتى في أظلم الأودية لا تسير وحدك.',
          zh: '即便行过幽暗低谷，也不必孤单惧怕。',
        },
      },
      {
        bookId: 'JOS',
        chapter: 1,
        verse: 9,
        why: {
          es: 'Llamado a ser fuerte y valiente al dar un paso nuevo.',
          en: 'A call to be strong and courageous when stepping into the unknown.',
          pt: 'Chamado para ser forte e corajoso ao dar um novo passo.',
          ar: 'دعوة للتشدد والشجاعة عند خوض خطوة جديدة.',
          zh: '当迈向未知新阶段时，当刚强壮胆。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 91,
        verse: 1,
        endVerse: 4,
        why: {
          es: 'Imagen de refugio seguro y protección bajo sus alas.',
          en: 'A vivid picture of refuge and shelter under protective wings.',
          pt: 'Imagem de refúgio seguro e proteção sob suas asas.',
          ar: 'صورة للملجأ الآمن والحماية تحت جناحيه.',
          zh: '投靠在至高者隐密处，得享安稳庇护。',
        },
      },
    ],
  },
  {
    id: 'grief',
    icon: 'heart',
    title: {
      es: 'Tristeza y duelo',
      en: 'Sadness & Grief',
      pt: 'Tristeza e luto',
      ar: 'الحزن والفقد',
      zh: '悲伤与哀恸',
    },
    subtitle: {
      es: 'Consuelo cercano cuando duele el corazón o atraviesas una pérdida',
      en: 'Gentle comfort when your heart aches or you face loss',
      pt: 'Consolo próximo quando o coração dói ou há uma perda',
      ar: 'تعزية قريبة حين ينكسر القلب أو تمر بفقدان',
      zh: '心碎或经历失落之时，温柔而贴近的安慰',
    },
    keywords: [
      'tristeza',
      'duelo',
      'perdida',
      'llorar',
      'dolor',
      'depresion',
      'consuelo',
      'luto',
      'angustia',
      'desanimo',
      'grief',
      'sadness',
      'loss',
      'mourning',
      'comfort',
      'brokenhearted',
      'depression',
      'tristeza',
      'luto',
      'dor',
      'consolo',
      'حزن',
      'فقد',
      'تعزية',
      'ألم',
      '悲伤',
      '哀恸',
      '安慰',
      '失落',
    ],
    passages: [
      {
        bookId: 'PSA',
        chapter: 34,
        verse: 18,
        why: {
          es: 'Dios permanece especialmente cerca de quienes tienen el corazón herido.',
          en: 'God stays especially close to the brokenhearted.',
          pt: 'Deus permanece especialmente perto dos que têm o coração ferido.',
          ar: 'الله قريب بشكل خاص من المنكسري القلوب.',
          zh: '耶和华靠近伤心的人，拯救灵性痛悔的人。',
        },
      },
      {
        bookId: 'MAT',
        chapter: 5,
        verse: 4,
        why: {
          es: 'Promesa breve y directa de consuelo para los que lloran.',
          en: 'A brief, direct promise of comfort for those who mourn.',
          pt: 'Promessa breve e direta de consolo para os que choram.',
          ar: 'وعد مباشر وقريب بالتعزية للحزانى.',
          zh: '哀恸的人有福了，因为他们必得安慰。',
        },
      },
      {
        bookId: '2CO',
        chapter: 1,
        verse: 3,
        endVerse: 4,
        why: {
          es: 'El consuelo recibido en el dolor también nos hace compasivos con otros.',
          en: 'The comfort we receive in pain equips us to comfort others.',
          pt: 'O consolo recebido na dor também nos torna compassivos com outros.',
          ar: 'التعزية التي ننالها في الألم تمنحنا رحمة لتعزية الآخرين.',
          zh: '在患难中所受的安慰，也能成为安慰他人的力量。',
        },
      },
      {
        bookId: 'REV',
        chapter: 21,
        verse: 4,
        why: {
          es: 'Esperanza eterna de un día sin lágrimas ni despedidas.',
          en: 'Eternal hope of a day with no more tears or sorrow.',
          pt: 'Esperança eterna de um dia sem lágrimas nem despedidas.',
          ar: 'رجاء أبدي بيوم بلا دموع ولا فراق.',
          zh: '永恒的盼望：擦去一切眼泪，不再有悲哀疼痛。',
        },
      },
    ],
  },
  {
    id: 'forgiveness',
    icon: 'hand-heart',
    title: {
      es: 'Perdón y culpa',
      en: 'Forgiveness & Guilt',
      pt: 'Perdão e culpa',
      ar: 'المغفرة والذنب',
      zh: '饶恕与愧疚',
    },
    subtitle: {
      es: 'Sanar el rencor y descansar de la culpa del pasado',
      en: 'Letting go of resentment and finding freedom from past guilt',
      pt: 'Curar a mágoa e descansar da culpa do passado',
      ar: 'شفاء الضغينة والتحرر من ذنب الماضي',
      zh: '放下怨恨，从过去的愧疚中得享释放',
    },
    keywords: [
      'perdon',
      'perdonar',
      'culpa',
      'rencor',
      'arrepentimiento',
      'pecado',
      'misericordia',
      'gracia',
      'reconciliacion',
      'forgiveness',
      'forgive',
      'guilt',
      'shame',
      'mercy',
      'grace',
      'perdao',
      'perdoar',
      'culpa',
      'magoa',
      'مغفرة',
      'تسامح',
      'ذنب',
      'رحمة',
      '饶恕',
      '宽恕',
      '愧疚',
      '赦免',
    ],
    passages: [
      {
        bookId: '1JN',
        chapter: 1,
        verse: 9,
        why: {
          es: 'Seguridad de perdón genuino y nuevo comienzo al reconocer nuestros errores.',
          en: 'Assurance of genuine forgiveness and a clean slate when we confess.',
          pt: 'Certeza de perdão genuíno e recomeço ao reconhecer nossos erros.',
          ar: 'يقين المغفرة الصادقة وبداية جديدة عند الاعتراف بأخطائنا.',
          zh: '坦诚认错便得真实赦免与洁净的新起点。',
        },
      },
      {
        bookId: 'EPH',
        chapter: 4,
        verse: 32,
        why: {
          es: 'Llamado a la bondad y a perdonar como también hemos sido perdonados.',
          en: 'A gentle call to kindness and forgiving as we have been forgiven.',
          pt: 'Chamado à bondade e a perdoar assim como fomos perdoados.',
          ar: 'دعوة للطف والتسامح كما نلنا المغفرة.',
          zh: '以恩慈相待，彼此饶恕，正如自己蒙了饶恕。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 103,
        verse: 11,
        endVerse: 12,
        why: {
          es: 'Cuán lejos quedan los errores pasados bajo la misericordia de Dios.',
          en: 'How far past failures are removed by God’s compassion.',
          pt: 'Quão longe ficam os erros passados sob a misericórdia de Deus.',
          ar: 'مدى بُعد أخطاء الماضي أمام رحمة الله الواسعة.',
          zh: '东离西有多远，过犯也在怜悯中被挪去多远。',
        },
      },
      {
        bookId: 'ROM',
        chapter: 8,
        verse: 1,
        why: {
          es: 'Libertad frente a la condenación constante y la culpa paralizante.',
          en: 'Freedom from constant condemnation and paralyzing guilt.',
          pt: 'Liberdade diante da condenação constante e da culpa.',
          ar: 'حرية من الإدانة المستمرة والشعور المرهق بالذنب.',
          zh: '脱离持续的定罪感与沉重的自责。',
        },
      },
    ],
  },
  {
    id: 'strength',
    icon: 'flame',
    title: {
      es: 'Fortaleza y cansancio',
      en: 'Strength & Weariness',
      pt: 'Força e cansaço',
      ar: 'القوة والتعب',
      zh: '力量与疲惫',
    },
    subtitle: {
      es: 'Renovar las fuerzas cuando sientes que no puedes más',
      en: 'Renewed energy when you feel worn out and drained',
      pt: 'Renovar as forças quando você sente que não aguenta mais',
      ar: 'تجديد القوة عندما تشعر بالإرهاق الشديد',
      zh: '身心俱疲之时，重新得力的应许',
    },
    keywords: [
      'fortaleza',
      'fuerza',
      'cansancio',
      'agotado',
      'debilidad',
      'animo',
      'resistir',
      'perseverar',
      'trabajo',
      'strength',
      'tired',
      'weary',
      'exhausted',
      'weakness',
      'endurance',
      'forca',
      'cansaco',
      'fraqueza',
      'قوة',
      'تعب',
      'إرهاق',
      'ضعف',
      '力量',
      '疲惫',
      '软弱',
      '刚强',
    ],
    passages: [
      {
        bookId: 'ISA',
        chapter: 40,
        verse: 29,
        endVerse: 31,
        why: {
          es: 'Quienes esperan en Dios renuevan fuerzas y levantan vuelo como águilas.',
          en: 'Those who hope in God renew their strength and soar like eagles.',
          pt: 'Os que esperam em Deus renovam as forças e voam como águias.',
          ar: 'المنتظرون الله يجددون قوتهم ويرتفعون كالنسور.',
          zh: '等候神的人必重新得力，如鹰展翅上腾。',
        },
      },
      {
        bookId: 'PHP',
        chapter: 4,
        verse: 13,
        why: {
          es: 'Fuerza interior para atravesar tanto la abundancia como la escasez.',
          en: 'Inner resilience to walk through both plenty and hardship.',
          pt: 'Força interior para atravessar momentos difíceis com firmeza.',
          ar: 'قوة داخلية تمنحك الثبات في كل الظروف.',
          zh: '靠着那加给力量的，凡事都能面对。',
        },
      },
      {
        bookId: '2CO',
        chapter: 12,
        verse: 9,
        why: {
          es: 'No hace falta fingir ser invencible: su gracia sostiene tu debilidad.',
          en: 'You don’t have to pretend to be invincible—grace meets you in weakness.',
          pt: 'Não é preciso fingir invencibilidade: a graça sustenta sua fraqueza.',
          ar: 'لا تحتاج لتصنع القوة؛ نعمته تسند ضعفك.',
          zh: '不必强装坚强，他的恩典在软弱中显得完全。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 46,
        verse: 1,
        endVerse: 2,
        why: {
          es: 'Refugio firme y ayuda inmediata incluso cuando todo parece temblar.',
          en: 'A steady refuge and ready help even when the ground feels shaky.',
          pt: 'Refúgio firme e socorro presente mesmo quando tudo parece abalar.',
          ar: 'ملجأ ثابت وعون حاضر حتى عندما تهتز الأرض من حولك.',
          zh: '在动荡患难中，他是随时的避难所与力量。',
        },
      },
    ],
  },
  {
    id: 'wisdom',
    icon: 'compass',
    title: {
      es: 'Sabiduría y decisiones',
      en: 'Wisdom & Decisions',
      pt: 'Sabedoria e decisões',
      ar: 'الحكمة والقرارات',
      zh: '智慧与抉择',
    },
    subtitle: {
      es: 'Claridad y dirección cuando toca elegir un camino importante',
      en: 'Clarity and direction when an important choice lies ahead',
      pt: 'Clareza e direção quando é hora de fazer uma escolha importante',
      ar: 'وضوح وإرشاد عند اتخاذ قرار مصيري',
      zh: '面临重要选择时，寻求清晰的方向与智慧',
    },
    keywords: [
      'sabiduria',
      'decisiones',
      'decision',
      'consejo',
      'camino',
      'direccion',
      'duda',
      'confundido',
      'futuro',
      'proposito',
      'wisdom',
      'decision',
      'guidance',
      'direction',
      'confused',
      'purpose',
      'sabedoria',
      'decisoes',
      'direcao',
      'حكمة',
      'قرار',
      'إرشاد',
      'حيرة',
      '智慧',
      '决定',
      '方向',
      '迷茫',
    ],
    passages: [
      {
        bookId: 'PRO',
        chapter: 3,
        verse: 5,
        endVerse: 6,
        why: {
          es: 'Confiar de corazón y pedir dirección antes de decidir por impulso.',
          en: 'Trust wholeheartedly and seek clear footing before rushing ahead.',
          pt: 'Confiar de coração e buscar direção antes de decidir por impulso.',
          ar: 'التوكل من كل القلب وطلب الإرشاد قبل التسرع في القرار.',
          zh: '专心仰赖而非单靠己意，在一切事上寻求指引。',
        },
      },
      {
        bookId: 'JAS',
        chapter: 1,
        verse: 5,
        why: {
          es: 'Si falta sabiduría, puedes pedirla abiertamente sin temor a reproche.',
          en: 'When you lack wisdom, you can ask freely without reproach.',
          pt: 'Se faltar sabedoria, você pode pedir abertamente sem receio.',
          ar: 'إن أعوزتك الحكمة يمكنك طلبها بثقة ودون تردد.',
          zh: '缺少智慧时，可以坦然祈求厚赐众人的神。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 119,
        verse: 105,
        why: {
          es: 'Luz suficiente para el próximo paso aunque no veas todo el mapa.',
          en: 'Enough light for your next step even when you cannot see the whole road.',
          pt: 'Luz suficiente para o próximo passo mesmo sem ver o mapa inteiro.',
          ar: 'نور يكفي لخطوتك التالية حتى لو لم ترَ الطريق كله.',
          zh: '虽未见全程地图，却有照亮脚前下一步的光。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 32,
        verse: 8,
        why: {
          es: 'Promesa de enseñanza cercana y consejo atento en tu camino.',
          en: 'A promise of attentive instruction and personal guidance.',
          pt: 'Promessa de ensino próximo e conselho atento no seu caminho.',
          ar: 'وعد بالتعليم القريب والإرشاد الحكيم في طريقك.',
          zh: '教导你当行的路，定睛劝戒与引导。',
        },
      },
    ],
  },
  {
    id: 'hope',
    icon: 'sun',
    title: {
      es: 'Esperanza y nuevos comienzos',
      en: 'Hope & New Beginnings',
      pt: 'Esperança e recomeços',
      ar: 'الرجاء وبدايات جديدة',
      zh: '盼望与新开始',
    },
    subtitle: {
      es: 'Luz hacia adelante cuando necesitas volver a empezar',
      en: 'Light ahead when you need a fresh start',
      pt: 'Luz à frente quando você precisa recomeçar',
      ar: 'نور للأمام عندما تحتاج إلى بداية جديدة',
      zh: '在需要重新出发时，看见前方的晨光',
    },
    keywords: [
      'esperanza',
      'futuro',
      'recomenzar',
      'nuevo comienzo',
      'aliento',
      'promesa',
      'luz',
      'hope',
      'future',
      'fresh start',
      'renewal',
      'promise',
      'esperanca',
      'recomeco',
      'رجاء',
      'أمل',
      'بداية جديدة',
      '盼望',
      '希望',
      '重新开始',
    ],
    passages: [
      {
        bookId: 'JER',
        chapter: 29,
        verse: 11,
        why: {
          es: 'Planes de bienestar y esperanza incluso en temporadas de exilio o espera.',
          en: 'Thoughts of peace and a hopeful future even in seasons of waiting.',
          pt: 'Planos de bem-estar e esperança mesmo em tempos de espera.',
          ar: 'أفكار سلام ورجاء حتى في أوقات الانتظار الصعبة.',
          zh: '赐平安与盼望的意念，照亮前行的未来。',
        },
      },
      {
        bookId: 'ROM',
        chapter: 8,
        verse: 28,
        why: {
          es: 'Incluso las piezas difíciles pueden tejer algo bueno con el tiempo.',
          en: 'Even painful pieces can be woven toward good over time.',
          pt: 'Mesmo as peças difíceis podem cooperar para o bem com o tempo.',
          ar: 'حتى الأحداث الصعبة يمكن أن تعمل معاً للخير.',
          zh: '万事互相效力，使困境中仍存美好转化。',
        },
      },
      {
        bookId: 'LAM',
        chapter: 3,
        verse: 22,
        endVerse: 23,
        why: {
          es: 'Cada mañana trae misericordias nuevas para empezar otra vez.',
          en: 'Every single morning brings fresh mercies to begin again.',
          pt: 'Cada manhã traz misericórdias novas para recomeçar.',
          ar: 'كل صباح يحمل مراحم جديدة لتبدأ من جديد.',
          zh: '每早晨都是新的怜悯，赐下重新出发的恩典。',
        },
      },
      {
        bookId: 'ROM',
        chapter: 15,
        verse: 13,
        why: {
          es: 'Bendición de gozo, paz y esperanza que desborda al confiar.',
          en: 'A blessing of overflowing joy, peace, and hope as you trust.',
          pt: 'Bênção de alegria, paz e esperança que transborda ao confiar.',
          ar: 'بركة فرح وسلام ورجاء يفيض بالثقة.',
          zh: '使你因信充满喜乐平安，大有盼望。',
        },
      },
    ],
  },
  {
    id: 'loneliness',
    icon: 'anchor',
    title: {
      es: 'Soledad y compañía',
      en: 'Loneliness & Presence',
      pt: 'Solidão e companhia',
      ar: 'الوحدة والرفقة',
      zh: '孤独与同在',
    },
    subtitle: {
      es: 'Recordar que eres visto, conocido y acompañado',
      en: 'Remembering that you are seen, known, and never abandoned',
      pt: 'Lembrar que você é visto, conhecido e acompanhado',
      ar: 'تذكّر أنك مرئي ومعروف ولست متروكاً وحدك',
      zh: '提醒自己始终被看见、被认识、不被撇下',
    },
    keywords: [
      'soledad',
      'solo',
      'sola',
      'abandono',
      'compania',
      'vacio',
      'incomprendido',
      'loneliness',
      'lonely',
      'alone',
      'abandoned',
      'presence',
      'solidao',
      'sozinho',
      'companhia',
      'وحدة',
      'وحيد',
      'رفقة',
      '孤独',
      '寂寞',
      '同在',
    ],
    passages: [
      {
        bookId: 'DEU',
        chapter: 31,
        verse: 8,
        why: {
          es: 'Promesa clara de que va delante de ti y nunca te dejará solo.',
          en: 'A clear promise that God goes before you and will not leave you.',
          pt: 'Promessa clara de que Ele vai adiante e nunca te deixará só.',
          ar: 'وعد واضح بأنه يسير أمامك ولن يتركك أبداً.',
          zh: '必在你前面行，与你同在，绝不撇下你。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 139,
        verse: 7,
        endVerse: 10,
        why: {
          es: 'A donde vayas, su mano te alcanza y te guía con cercanía.',
          en: 'Wherever you go, His hand reaches you and holds you close.',
          pt: 'Aonde quer que você vá, a mão dEle te alcança e te guia.',
          ar: 'أينما ذهبت، يده تصل إليك وتقودك بقرب.',
          zh: '无论身在何处，他的手必引导并扶持你。',
        },
      },
      {
        bookId: 'HEB',
        chapter: 13,
        verse: 5,
        why: {
          es: 'Certeza breve de fidelidad: «No te desampararé ni te dejaré».',
          en: 'A quiet certainty of faithfulness: “I will never leave you.”',
          pt: 'Certeza serena de fidelidade: "Nunca te deixarei nem te abandonarei".',
          ar: 'يقين هادئ بالوفاء: «لا أُهملك ولا أتركك».',
          zh: '信实的应许：“我总不撇下你，也不丢弃你。”',
        },
      },
      {
        bookId: 'PSA',
        chapter: 27,
        verse: 10,
        why: {
          es: 'Aun cuando los vínculos humanos fallan, Dios te acoge.',
          en: 'Even when human ties fall short, God welcomes and holds you.',
          pt: 'Mesmo quando laços humanos falham, Deus te acolhe.',
          ar: 'حتى حين تخذلك العلاقات البشرية، الله يحتضنك.',
          zh: '即便人间关系有所欠缺，他仍必收留照顾你。',
        },
      },
    ],
  },
  {
    id: 'love-family',
    icon: 'users',
    title: {
      es: 'Amor y familia',
      en: 'Love & Family',
      pt: 'Amor e família',
      ar: 'المحبة والأسرة',
      zh: '爱与家庭',
    },
    subtitle: {
      es: 'Cuidar el hogar, el matrimonio, los hijos y las relaciones',
      en: 'Nurturing home, marriage, children, and everyday relationships',
      pt: 'Cuidar do lar, casamento, filhos e relacionamentos',
      ar: 'رعاية البيت والزواج والأبناء والعلاقات اليومية',
      zh: '以温柔与忍耐建造家庭、婚姻与人际关系',
    },
    keywords: [
      'amor',
      'familia',
      'hogar',
      'matrimonio',
      'esposo',
      'esposa',
      'hijos',
      'padres',
      'amigos',
      'relaciones',
      'love',
      'family',
      'marriage',
      'home',
      'children',
      'friends',
      'relationships',
      'familia',
      'casamento',
      'filhos',
      'محبة',
      'حب',
      'أسرة',
      'عائلة',
      'زواج',
      '爱',
      '家庭',
      '婚姻',
      '关系',
    ],
    passages: [
      {
        bookId: '1CO',
        chapter: 13,
        verse: 4,
        endVerse: 7,
        why: {
          es: 'El retrato clásico del amor paciente, bondadoso y sin orgullo.',
          en: 'The classic portrait of patient, kind, unselfish love.',
          pt: 'O retrato clássico do amor paciente, bondoso e sem orgulho.',
          ar: 'الصورة الكلاسيكية للمحبة الصبورة واللطيفة والمتواضعة.',
          zh: '关于恒久忍耐、恩慈不自夸之爱的经典篇章。',
        },
      },
      {
        bookId: 'COL',
        chapter: 3,
        verse: 12,
        endVerse: 14,
        why: {
          es: 'Compasión, humildad y amor como el lazo que une la convivencia.',
          en: 'Compassion, humility, and love as the bond that holds people together.',
          pt: 'Compaixão, humildade e amor como o elo que une a convivência.',
          ar: 'الرحمة والتواضع والمحبة كرباط يجمع القلوب في البيت.',
          zh: '以怜悯、谦虚与爱心作为联络全德的纽带。',
        },
      },
      {
        bookId: 'JHN',
        chapter: 3,
        verse: 16,
        why: {
          es: 'El fundamento del amor incondicional de Dios por toda la humanidad.',
          en: 'The heart of God’s unconditional love for the whole world.',
          pt: 'O fundamento do amor incondicional de Deus por toda a humanidade.',
          ar: 'جوهر محبة الله غير المشروطة لكل العالم.',
          zh: '神爱世人的核心宣告与无条件之爱。',
        },
      },
      {
        bookId: 'PRO',
        chapter: 15,
        verse: 1,
        why: {
          es: 'Una respuesta suave desarma conflictos y cuida la paz en casa.',
          en: 'A gentle answer calms tension and protects peace at home.',
          pt: 'Uma resposta branda desarma conflitos e protege a paz no lar.',
          ar: 'الجواب اللين يصرف الغضب ويحفظ سلام البيت.',
          zh: '回答柔和使怒消退，守护家中的和睦。',
        },
      },
    ],
  },
  {
    id: 'gratitude',
    icon: 'sparkles',
    title: {
      es: 'Gratitud y gozo',
      en: 'Gratitude & Joy',
      pt: 'Gratidão e alegria',
      ar: 'الشكر والفرح',
      zh: '感恩与喜乐',
    },
    subtitle: {
      es: 'Dar gracias, celebrar lo bueno y cultivar un corazón agradecido',
      en: 'Giving thanks, noticing daily blessings, and cultivating joy',
      pt: 'Dar graças, celebrar o bem e cultivar um coração grato',
      ar: 'تقديم الشكر وملاحظة البركات اليومية وتنمية الفرح',
      zh: '数算恩典，在日常之中培养感恩与喜乐之心',
    },
    keywords: [
      'gratitud',
      'gracias',
      'agradecimiento',
      'gozo',
      'alegria',
      'felicidad',
      'bendicion',
      'alabanza',
      'gratitude',
      'thankful',
      'thanksgiving',
      'joy',
      'happiness',
      'praise',
      'blessing',
      'gratidao',
      'alegria',
      'bencao',
      'شكر',
      'امتنان',
      'فرح',
      'بركة',
      '感恩',
      '感谢',
      '喜乐',
      '赞美',
    ],
    passages: [
      {
        bookId: '1TH',
        chapter: 5,
        verse: 16,
        endVerse: 18,
        why: {
          es: 'Tres hábitos breves: alegría constante, oración cercana y gratitud diaria.',
          en: 'Three simple rhythms: steady joy, open prayer, and daily gratitude.',
          pt: 'Três hábitos simples: alegria constante, oração e gratidão diária.',
          ar: 'ثلاث عادات بسيطة: الفرح الدائم، الصلاة القريبة، والشكر اليومي.',
          zh: '常常喜乐、不住祷告、凡事谢恩的日常节奏。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 118,
        verse: 24,
        why: {
          es: 'Recibir el día de hoy como un regalo digno de celebrar.',
          en: 'Welcoming today as a gift worth rejoicing in.',
          pt: 'Receber o dia de hoje como um presente digno de celebrar.',
          ar: 'استقبال هذا اليوم كعطية تستحق الفرح والشكر.',
          zh: '将今天视为值得欢喜快乐的礼物。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 100,
        verse: 4,
        endVerse: 5,
        why: {
          es: 'Entrar en presencia de Dios con acción de gracias por su bondad fiel.',
          en: 'Entering with thanksgiving for enduring kindness and faithfulness.',
          pt: 'Entrar na presença de Deus com gratidão por sua bondade fiel.',
          ar: 'الدخول بالشكر والحمد على صلاحه ووفائه الدائم.',
          zh: '当称谢进入他的门，赞美他的慈爱与信实。',
        },
      },
      {
        bookId: 'NEH',
        chapter: 8,
        verse: 10,
        why: {
          es: 'El gozo que nace de Dios también renueva tu fuerza.',
          en: 'The joy that comes from God becomes your real strength.',
          pt: 'A alegria que vem de Deus também se torna a sua força.',
          ar: 'الفرح القادم من الله يصبح مصدر قوتك الحقيقية.',
          zh: '靠主而得的喜乐，正是你内在的力量。',
        },
      },
    ],
  },
  {
    id: 'faith',
    icon: 'leaf',
    title: {
      es: 'Fe y confianza',
      en: 'Faith & Trust',
      pt: 'Fé e confiança',
      ar: 'الإيمان والثقة',
      zh: '信心与倚靠',
    },
    subtitle: {
      es: 'Sostener la fe cuando no entiendes todo lo que ocurre',
      en: 'Holding onto faith when you cannot see the whole picture',
      pt: 'Manter a fé quando você não entende tudo o que acontece',
      ar: 'التمسك بالإيمان حين لا تتضح الصورة كاملة',
      zh: '在尚未看清全貌时，仍稳固信心与倚靠',
    },
    keywords: [
      'fe',
      'confianza',
      'confiar',
      'creer',
      'dudas',
      'fidelidad',
      'faith',
      'trust',
      'believe',
      'doubt',
      'trusting',
      'fe',
      'confianca',
      'crer',
      'إيمان',
      'ثقة',
      'توكل',
      '信心',
      '相信',
      '信靠',
    ],
    passages: [
      {
        bookId: 'HEB',
        chapter: 11,
        verse: 1,
        why: {
          es: 'Definición clásica de la fe como certeza en lo que se espera.',
          en: 'The classic definition of faith as confidence in what we hope for.',
          pt: 'Definição clássica da fé como firmeza naquilo que se espera.',
          ar: 'التعريف الكلاسيكي للإيمان كثقة راسخة فيما يُرجى.',
          zh: '信心的经典定义：所望之事的实底，未见之事的确据。',
        },
      },
      {
        bookId: 'MRK',
        chapter: 9,
        verse: 23,
        endVerse: 24,
        why: {
          es: 'Una oración honesta cuando tienes fe y dudas al mismo tiempo.',
          en: 'An honest prayer for moments when faith and doubt sit side by side.',
          pt: 'Uma oração honesta para quando fé e dúvida caminham juntas.',
          ar: 'صلاة صادقة للحظات يجتمع فيها الإيمان والشك معاً.',
          zh: '当信心与疑惑并存时最真诚的祷告：“我信，但我的信不足，求主帮助。”',
        },
      },
      {
        bookId: '2CO',
        chapter: 5,
        verse: 7,
        why: {
          es: 'Caminar guiados por la confianza y no solo por las apariencias.',
          en: 'Walking guided by trust rather than appearances alone.',
          pt: 'Caminhar guiados pela confiança e não apenas pelo que se vê.',
          ar: 'السير بالثقة والإيمان لا بالمظهر وحده.',
          zh: '行事为人是凭着信心，不是凭着眼见。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 56,
        verse: 3,
        why: {
          es: 'Decisión práctica para el instante mismo en que aparece el temor.',
          en: 'A practical anchor for the exact moment fear rises.',
          pt: 'Decisão prática para o exato instante em que o medo surge.',
          ar: 'قرار عملي في اللحظة نفسها التي يظهر فيها الخوف.',
          zh: '就在惧怕升起的那一刻，选择倚靠的简短宣告。',
        },
      },
    ],
  },
  {
    id: 'patience',
    icon: 'clock',
    title: {
      es: 'Paciencia y espera',
      en: 'Patience & Waiting',
      pt: 'Paciência e espera',
      ar: 'الصبر والانتظار',
      zh: '忍耐与等候',
    },
    subtitle: {
      es: 'Mantener la calma cuando las respuestas tardan en llegar',
      en: 'Staying steady when answers take longer than hoped',
      pt: 'Manter a serenidade quando as respostas demoram a chegar',
      ar: 'الثبات والهدوء عندما تتأخر الإجابات',
      zh: '当回应尚需时日，在等候中保持平稳安息',
    },
    keywords: [
      'paciencia',
      'esperar',
      'espera',
      'tiempo',
      'prisa',
      'frustracion',
      'perseverancia',
      'patience',
      'waiting',
      'wait',
      'timing',
      'perseverance',
      'frustration',
      'paciencia',
      'espera',
      'tempo',
      'صبر',
      'انتظار',
      'تأني',
      '忍耐',
      '耐心',
      '等候',
    ],
    passages: [
      {
        bookId: 'ECC',
        chapter: 3,
        verse: 1,
        endVerse: 4,
        why: {
          es: 'Cada estación de la vida tiene su tiempo y propósito bajo el cielo.',
          en: 'Every season of life has its own time and purpose under heaven.',
          pt: 'Cada estação da vida tem o seu tempo e propósito debaixo do céu.',
          ar: 'لكل فصل في الحياة وقته وحكمته تحت السماء.',
          zh: '天下万物都有定时，每个季节皆有其意义。',
        },
      },
      {
        bookId: 'PSA',
        chapter: 27,
        verse: 14,
        why: {
          es: 'Ánimo para esperar con el corazón firme y no rendirse antes de tiempo.',
          en: 'Encouragement to wait with a steady heart and not lose courage.',
          pt: 'Ânimo para esperar com o coração firme sem desistir cedo demais.',
          ar: 'تشجيع على الانتظار بقلب ثابت وشجاع.',
          zh: '等候并壮胆，坚定心志不轻易灰心。',
        },
      },
      {
        bookId: 'GAL',
        chapter: 6,
        verse: 9,
        why: {
          es: 'No cansarse de hacer el bien: la cosecha llega a su debido tiempo.',
          en: 'Do not grow weary of doing good—the harvest comes in due time.',
          pt: 'Não se cansar de fazer o bem: a colheita chega no tempo certo.',
          ar: 'لا تملّ من فعل الخير، فالحصاد يأتي في أوانه.',
          zh: '行善不可丧志，若不灰心，到了时候就要收成。',
        },
      },
      {
        bookId: 'ROM',
        chapter: 12,
        verse: 12,
        why: {
          es: 'Alegres en la esperanza, pacientes en la prueba y constantes en oración.',
          en: 'Joyful in hope, patient in hardship, faithful in prayer.',
          pt: 'Alegres na esperança, pacientes na tribulação e firmes na oração.',
          ar: 'فرحين في الرجاء، صابرين في الضيق، مواظبين على الصلاة.',
          zh: '在指望中喜乐，在患难中忍耐，祷告恒切。',
        },
      },
    ],
  },
];

export function normalizeTopicQuery(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const TOPIC_STOP_WORDS = new Set([
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'un',
  'una',
  'unos',
  'unas',
  'en',
  'con',
  'por',
  'para',
  'que',
  'como',
  'sobre',
  'tengo',
  'necesito',
  'quiero',
  'the',
  'and',
  'for',
  'with',
  'about',
  'from',
  'that',
  'this',
  'have',
  'need',
  'dos',
  'das',
  'com',
  'uma',
  'tenho',
]);

export function searchLifeTopics(
  query: string,
  language: BibleLanguage
): LifeTopic[] {
  const normalized = normalizeTopicQuery(query);
  if (!normalized) {
    return LIFE_TOPICS;
  }

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const tokens = rawTokens.filter(
    (token) =>
      !TOPIC_STOP_WORDS.has(token) &&
      (token.length >= 3 || token === 'fe' || /[^\x20-\x7F]/.test(token))
  );
  if (tokens.length === 0) {
    return [];
  }

  const scored: Array<{ topic: LifeTopic; score: number }> = [];

  for (const topic of LIFE_TOPICS) {
    const titleNorm = normalizeTopicQuery(topic.title[language]);
    const subtitleNorm = normalizeTopicQuery(topic.subtitle[language]);
    const keywordsNorm = topic.keywords.map(normalizeTopicQuery);
    const whyNorm = topic.passages
      .map((p) => normalizeTopicQuery(p.why[language]))
      .join(' ');

    let score = 0;
    let matchedCount = 0;

    for (const token of tokens) {
      let tokenScore = 0;

      if (titleNorm === token || keywordsNorm.includes(token)) {
        tokenScore = 100;
      } else if (titleNorm.includes(token)) {
        tokenScore = 70;
      } else if (
        keywordsNorm.some(
          (kw) => kw.includes(token) || (token.includes(kw) && kw.length >= 4)
        )
      ) {
        tokenScore = 55;
      } else if (subtitleNorm.includes(token)) {
        tokenScore = 30;
      } else if (token.length >= 4 && whyNorm.includes(token)) {
        tokenScore = 15;
      }

      if (tokenScore > 0) {
        matchedCount += 1;
      }
      score += tokenScore;
    }

    if (score > 0 && (matchedCount === tokens.length || score >= 55)) {
      scored.push({ topic, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.topic);
}
