import { BibleLanguage } from '../types/bible';

export interface Translations {
  title: string;
  subtitle: string;
  book: string;
  version: string;
  chapter: string;
  verse: string;
  search: string;
  quickSearchLabel: string;
  quickSearchPlaceholder: string;
  quickSearchError: string;
  popularVerses: string;
  language: string;
  errorNotFound: string;
  errorUnexpected: string;
  errorAnalysis: string;
  errorConfig: string;
  retry: string;
  copy: string;
  copied: string;
  copyAnalysis: string;
  copiedAnalysis: string;
  share: string;
  linkCopied: string;
  favorite: string;
  favorited: string;
  favoritesTab: string;
  recentTab: string;
  emptyFavorites: string;
  emptyRecent: string;
  clearHistory: string;
  previousVerse: string;
  nextVerse: string;
  aiStudyTitle: string;
  aiStudyDescription: string;
  generateAnalysis: string;
  cachedBadge: string;
  summary: string;
  detailedExplanation: string;
  historicalContext: string;
  culturalAspects: string;
  practicalApplications: string;
  loadingAnalysis: string;
  enableDarkMode: string;
  enableLightMode: string;
  invalidReference: string;
}

export const translations: Record<BibleLanguage, Translations> = {
  en: {
    title: 'ResuBiblia',
    subtitle: 'Explore Scripture clearly and generate AI study notes only when you need them',
    book: 'Book',
    version: 'Version',
    chapter: 'Chapter',
    verse: 'Verse',
    search: 'Read verse',
    quickSearchLabel: 'Quick lookup',
    quickSearchPlaceholder: 'e.g. John 3:16, Psalms 23:1, Rom 8:28',
    quickSearchError: 'Could not recognize that reference. Try something like "John 3:16".',
    popularVerses: 'Suggested verses',
    language: 'Language',
    errorNotFound: 'Verse not found. Please check the reference.',
    errorUnexpected: 'Unexpected error. Please try again.',
    errorAnalysis: 'Could not generate AI analysis for this verse.',
    errorConfig: 'Server AI API key is missing or invalid.',
    retry: 'Retry',
    copy: 'Copy',
    copied: 'Copied',
    copyAnalysis: 'Copy analysis',
    copiedAnalysis: 'Analysis copied',
    share: 'Share link',
    linkCopied: 'Link copied',
    favorite: 'Save',
    favorited: 'Saved',
    favoritesTab: 'Favorites',
    recentTab: 'Recent',
    emptyFavorites: 'Your saved verses will appear here.',
    emptyRecent: 'Your recently read verses will appear here.',
    clearHistory: 'Clear',
    previousVerse: 'Previous',
    nextVerse: 'Next',
    aiStudyTitle: 'AI Study & Summary',
    aiStudyDescription:
      'Generate a concise summary, historical context, cultural background, and practical applications on demand.',
    generateAnalysis: 'Generate AI summary',
    cachedBadge: 'Saved locally',
    summary: 'Summary',
    detailedExplanation: 'Deep Study',
    historicalContext: 'Historical Context',
    culturalAspects: 'Cultural Aspects',
    practicalApplications: 'Practical Applications',
    loadingAnalysis: 'Generating study notes...',
    enableDarkMode: 'Enable dark mode',
    enableLightMode: 'Enable light mode',
    invalidReference: 'Please enter a valid chapter and verse number.',
  },
  es: {
    title: 'ResuBiblia',
    subtitle: 'Explora la Biblia con claridad y genera análisis con IA solo cuando lo necesites',
    book: 'Libro',
    version: 'Versión',
    chapter: 'Capítulo',
    verse: 'Versículo',
    search: 'Leer versículo',
    quickSearchLabel: 'Búsqueda rápida por cita',
    quickSearchPlaceholder: 'Ej. Juan 3:16, Salmos 23:1, Rom 8:28',
    quickSearchError: 'No se reconoció esa referencia. Prueba con algo como «Juan 3:16».',
    popularVerses: 'Versículos sugeridos',
    language: 'Idioma',
    errorNotFound: 'Versículo no encontrado. Verifica la referencia.',
    errorUnexpected: 'Error inesperado. Intenta nuevamente.',
    errorAnalysis: 'No se pudo generar el análisis con IA para este versículo.',
    errorConfig: 'La clave API de IA del servidor falta o es inválida.',
    retry: 'Reintentar',
    copy: 'Copiar',
    copied: 'Copiado',
    copyAnalysis: 'Copiar análisis',
    copiedAnalysis: 'Análisis copiado',
    share: 'Compartir',
    linkCopied: 'Enlace copiado',
    favorite: 'Guardar',
    favorited: 'Guardado',
    favoritesTab: 'Favoritos',
    recentTab: 'Recientes',
    emptyFavorites: 'Tus versículos guardados aparecerán aquí.',
    emptyRecent: 'Los versículos que consultes aparecerán aquí.',
    clearHistory: 'Limpiar',
    previousVerse: 'Anterior',
    nextVerse: 'Siguiente',
    aiStudyTitle: 'Resumen y Estudio con IA',
    aiStudyDescription:
      'Genera bajo demanda un resumen conciso, contexto histórico, aspectos culturales y aplicaciones prácticas sin gastar tokens automáticamente.',
    generateAnalysis: 'Generar resumen con IA',
    cachedBadge: 'Guardado en caché',
    summary: 'Resumen',
    detailedExplanation: 'Estudio Detallado',
    historicalContext: 'Contexto Histórico',
    culturalAspects: 'Aspectos Culturales',
    practicalApplications: 'Aplicaciones Prácticas',
    loadingAnalysis: 'Generando estudio bíblico...',
    enableDarkMode: 'Activar modo oscuro',
    enableLightMode: 'Activar modo claro',
    invalidReference: 'Ingresa un número válido de capítulo y versículo.',
  },
  pt: {
    title: 'ResuBiblia',
    subtitle: 'Explore a Bíblia com clareza e gere análises com IA apenas quando precisar',
    book: 'Livro',
    version: 'Versão',
    chapter: 'Capítulo',
    verse: 'Versículo',
    search: 'Ler versículo',
    quickSearchLabel: 'Busca rápida por referência',
    quickSearchPlaceholder: 'Ex. João 3:16, Salmos 23:1, Rom 8:28',
    quickSearchError: 'Não foi possível reconhecer essa referência. Tente "João 3:16".',
    popularVerses: 'Versículos sugeridos',
    language: 'Idioma',
    errorNotFound: 'Versículo não encontrado. Verifique a referência.',
    errorUnexpected: 'Erro inesperado. Tente novamente.',
    errorAnalysis: 'Não foi possível gerar a análise com IA para este versículo.',
    errorConfig: 'A chave de API de IA do servidor está ausente ou inválida.',
    retry: 'Tentar novamente',
    copy: 'Copiar',
    copied: 'Copiado',
    copyAnalysis: 'Copiar análise',
    copiedAnalysis: 'Análise copiada',
    share: 'Compartilhar',
    linkCopied: 'Link copiado',
    favorite: 'Salvar',
    favorited: 'Salvo',
    favoritesTab: 'Favoritos',
    recentTab: 'Recentes',
    emptyFavorites: 'Seus versículos salvos aparecerão aqui.',
    emptyRecent: 'Os versículos consultados recentemente aparecerão aqui.',
    clearHistory: 'Limpar',
    previousVerse: 'Anterior',
    nextVerse: 'Próximo',
    aiStudyTitle: 'Resumo e Estudo com IA',
    aiStudyDescription:
      'Gere sob demanda um resumo conciso, contexto histórico, aspectos culturais e aplicações práticas sem gastar tokens automaticamente.',
    generateAnalysis: 'Gerar resumo com IA',
    cachedBadge: 'Salvo em cache',
    summary: 'Resumo',
    detailedExplanation: 'Estudo Detalhado',
    historicalContext: 'Contexto Histórico',
    culturalAspects: 'Aspectos Culturais',
    practicalApplications: 'Aplicações Práticas',
    loadingAnalysis: 'Gerando estudo bíblico...',
    enableDarkMode: 'Ativar modo escuro',
    enableLightMode: 'Ativar modo claro',
    invalidReference: 'Informe um número válido de capítulo e versículo.',
  },
  ar: {
    title: 'ريسوبيبليا',
    subtitle: 'استكشف الكتاب المقدس بوضوح وأنشئ دراسة بالذكاء الاصطناعي عند الحاجة فقط',
    book: 'الكتاب',
    version: 'الترجمة',
    chapter: 'الإصحاح',
    verse: 'الآية',
    search: 'قراءة الآية',
    quickSearchLabel: 'بحث سريع بالمرجع',
    quickSearchPlaceholder: 'مثال: يوحنا 3:16 أو John 3:16',
    quickSearchError: 'تعذر التعرف على المرجع. جرّب مثلًا "يوحنا 3:16".',
    popularVerses: 'آيات مقترحة',
    language: 'اللغة',
    errorNotFound: 'الآية غير موجودة. يرجى التحقق من المرجع.',
    errorUnexpected: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
    errorAnalysis: 'تعذر إنشاء التحليل بالذكاء الاصطناعي لهذه الآية.',
    errorConfig: 'مفتاح API للذكاء الاصطناعي مفقود أو غير صالح.',
    retry: 'إعادة المحاولة',
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyAnalysis: 'نسخ التحليل',
    copiedAnalysis: 'تم نسخ التحليل',
    share: 'مشاركة',
    linkCopied: 'تم نسخ الرابط',
    favorite: 'حفظ',
    favorited: 'محفوظة',
    favoritesTab: 'المفضلة',
    recentTab: 'الأخيرة',
    emptyFavorites: 'ستظهر الآيات المحفوظة هنا.',
    emptyRecent: 'ستظهر الآيات التي قرأتها مؤخرًا هنا.',
    clearHistory: 'مسح',
    previousVerse: 'السابقة',
    nextVerse: 'التالية',
    aiStudyTitle: 'ملخص ودراسة بالذكاء الاصطناعي',
    aiStudyDescription:
      'أنشئ عند الطلب ملخصًا موجزًا وسياقًا تاريخيًا وجوانب ثقافية وتطبيقات عملية دون استهلاك تلقائي للرصيد.',
    generateAnalysis: 'إنشاء ملخص بالذكاء الاصطناعي',
    cachedBadge: 'محفوظ محليًا',
    summary: 'ملخص',
    detailedExplanation: 'دراسة مفصلة',
    historicalContext: 'السياق التاريخي',
    culturalAspects: 'الجوانب الثقافية',
    practicalApplications: 'التطبيقات العملية',
    loadingAnalysis: 'جاري إنشاء الدراسة...',
    enableDarkMode: 'تفعيل الوضع الداكن',
    enableLightMode: 'تفعيل الوضع الفاتح',
    invalidReference: 'يرجى إدخال رقم إصحاح وآية صالحين.',
  },
  zh: {
    title: 'ResuBiblia',
    subtitle: '清晰阅读圣经经文，仅在需要时按需生成 AI 研经解析',
    book: '书卷',
    version: '译本',
    chapter: '章',
    verse: '节',
    search: '阅读经文',
    quickSearchLabel: '快速经文查找',
    quickSearchPlaceholder: '例如：约翰福音 3:16 或 John 3:16',
    quickSearchError: '无法识别该经文引用，请尝试如“约翰福音 3:16”。',
    popularVerses: '精选经文',
    language: '语言',
    errorNotFound: '未找到经文，请检查章节引用。',
    errorUnexpected: '发生意外错误，请重试。',
    errorAnalysis: '无法生成该经文的 AI 分析。',
    errorConfig: '服务器的 AI API 密钥缺失或无效。',
    retry: '重试',
    copy: '复制',
    copied: '已复制',
    copyAnalysis: '复制解析',
    copiedAnalysis: '已复制解析',
    share: '分享链接',
    linkCopied: '链接已复制',
    favorite: '收藏',
    favorited: '已收藏',
    favoritesTab: '收藏夹',
    recentTab: '最近阅读',
    emptyFavorites: '你收藏的经文会显示在这里。',
    emptyRecent: '你最近查阅的经文会显示在这里。',
    clearHistory: '清空',
    previousVerse: '上一节',
    nextVerse: '下一节',
    aiStudyTitle: 'AI 经文摘要与研读',
    aiStudyDescription:
      '按需生成简明摘要、历史背景、文化层面和实际应用，不会自动消耗 Token。',
    generateAnalysis: '生成 AI 摘要',
    cachedBadge: '本地缓存',
    summary: '摘要',
    detailedExplanation: '深入解析',
    historicalContext: '历史背景',
    culturalAspects: '文化层面',
    practicalApplications: '实际应用',
    loadingAnalysis: '正在生成研经解析...',
    enableDarkMode: '启用深色模式',
    enableLightMode: '启用浅色模式',
    invalidReference: '请输入有效的章和节编号。',
  },
};
