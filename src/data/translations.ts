import { BibleLanguage } from '../types/bible';

export interface Translations {
  title: string;
  subtitle: string;
  book: string;
  version: string;
  chapter: string;
  verse: string;
  endVerse: string;
  optionalShort: string;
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
  compare: string;
  closeCompare: string;
  compareWith: string;
  loadingComparison: string;
  comparisonError: string;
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
  viewChapter: string;
  hideChapter: string;
  loadingChapter: string;
  chapterLoadError: string;
  chapterClickHint: string;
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
    endVerse: 'To',
    optionalShort: 'opt.',
    search: 'Read',
    quickSearchLabel: 'Quick lookup (verse or range)',
    quickSearchPlaceholder: 'e.g. John 3:16, Psalms 23:1-4, Rom 8:28',
    quickSearchError: 'Could not recognize that reference. Try "John 3:16" or "Psalms 23:1-4".',
    popularVerses: 'Suggested verses',
    language: 'Language',
    errorNotFound: 'Verse or range not found. Please check the reference.',
    errorUnexpected: 'Unexpected error. Please try again.',
    errorAnalysis: 'Could not generate AI analysis for this passage.',
    errorConfig: 'Server AI API key is missing or invalid.',
    retry: 'Retry',
    copy: 'Copy',
    copied: 'Copied',
    copyAnalysis: 'Copy analysis',
    copiedAnalysis: 'Analysis copied',
    compare: 'Compare',
    closeCompare: 'Close compare',
    compareWith: 'Compare with',
    loadingComparison: 'Loading comparison...',
    comparisonError: 'Could not load this version for comparison.',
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
    viewChapter: 'Full chapter',
    hideChapter: 'Hide chapter',
    loadingChapter: 'Loading full chapter...',
    chapterLoadError: 'Could not load chapter context.',
    chapterClickHint: 'Click any verse to jump to it',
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
    invalidReference: 'Enter a valid chapter and verse (ranges up to 20 verses).',
  },
  es: {
    title: 'ResuBiblia',
    subtitle: 'Explora la Biblia con claridad y genera análisis con IA solo cuando lo necesites',
    book: 'Libro',
    version: 'Versión',
    chapter: 'Capítulo',
    verse: 'Versículo',
    endVerse: 'Hasta',
    optionalShort: 'opc.',
    search: 'Leer',
    quickSearchLabel: 'Búsqueda rápida (versículo o rango)',
    quickSearchPlaceholder: 'Ej. Juan 3:16, Salmos 23:1-4, Rom 8:28',
    quickSearchError: 'No se reconoció esa cita. Prueba «Juan 3:16» o «Salmos 23:1-4».',
    popularVerses: 'Versículos sugeridos',
    language: 'Idioma',
    errorNotFound: 'Versículo o rango no encontrado. Verifica la referencia.',
    errorUnexpected: 'Error inesperado. Intenta nuevamente.',
    errorAnalysis: 'No se pudo generar el análisis con IA para este pasaje.',
    errorConfig: 'La clave API de IA del servidor falta o es inválida.',
    retry: 'Reintentar',
    copy: 'Copiar',
    copied: 'Copiado',
    copyAnalysis: 'Copiar análisis',
    copiedAnalysis: 'Análisis copiado',
    compare: 'Comparar',
    closeCompare: 'Cerrar comparación',
    compareWith: 'Comparar con',
    loadingComparison: 'Cargando versión...',
    comparisonError: 'No se pudo cargar esta versión para comparar.',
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
    viewChapter: 'Capítulo completo',
    hideChapter: 'Ocultar capítulo',
    loadingChapter: 'Cargando capítulo completo...',
    chapterLoadError: 'No se pudo cargar el contexto del capítulo.',
    chapterClickHint: 'Haz clic en cualquier versículo para ir a él',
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
    invalidReference: 'Ingresa un capítulo y versículo válidos (rangos de hasta 20 versículos).',
  },
  pt: {
    title: 'ResuBiblia',
    subtitle: 'Explore a Bíblia com clareza e gere análises com IA apenas quando precisar',
    book: 'Livro',
    version: 'Versão',
    chapter: 'Capítulo',
    verse: 'Versículo',
    endVerse: 'Até',
    optionalShort: 'opc.',
    search: 'Ler',
    quickSearchLabel: 'Busca rápida (versículo ou trecho)',
    quickSearchPlaceholder: 'Ex. João 3:16, Salmos 23:1-4, Rom 8:28',
    quickSearchError: 'Referência inválida. Tente "João 3:16" ou "Salmos 23:1-4".',
    popularVerses: 'Versículos sugeridos',
    language: 'Idioma',
    errorNotFound: 'Versículo ou trecho não encontrado. Verifique a referência.',
    errorUnexpected: 'Erro inesperado. Tente novamente.',
    errorAnalysis: 'Não foi possível gerar a análise com IA para esta passagem.',
    errorConfig: 'A chave de API de IA do servidor está ausente ou inválida.',
    retry: 'Tentar novamente',
    copy: 'Copiar',
    copied: 'Copiado',
    copyAnalysis: 'Copiar análise',
    copiedAnalysis: 'Análise copiada',
    compare: 'Comparar',
    closeCompare: 'Fechar comparação',
    compareWith: 'Comparar com',
    loadingComparison: 'Carregando versão...',
    comparisonError: 'Não foi possível carregar esta versão para comparar.',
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
    viewChapter: 'Capítulo completo',
    hideChapter: 'Ocultar capítulo',
    loadingChapter: 'Carregando capítulo completo...',
    chapterLoadError: 'Não foi possível carregar o contexto do capítulo.',
    chapterClickHint: 'Clique em qualquer versículo para ir até ele',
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
    invalidReference: 'Informe capítulo e versículo válidos (trechos de até 20 versículos).',
  },
  ar: {
    title: 'ريسوبيبليا',
    subtitle: 'استكشف الكتاب المقدس بوضوح وأنشئ دراسة بالذكاء الاصطناعي عند الحاجة فقط',
    book: 'الكتاب',
    version: 'الترجمة',
    chapter: 'الإصحاح',
    verse: 'الآية',
    endVerse: 'إلى',
    optionalShort: 'اختياري',
    search: 'قراءة',
    quickSearchLabel: 'بحث سريع (آية أو مقطع)',
    quickSearchPlaceholder: 'مثال: يوحنا 3:16 أو المزامير 23:1-4',
    quickSearchError: 'تعذر التعرف على المرجع. جرّب "يوحنا 3:16" أو "المزامير 23:1-4".',
    popularVerses: 'آيات مقترحة',
    language: 'اللغة',
    errorNotFound: 'الآية أو المقطع غير موجود. يرجى التحقق من المرجع.',
    errorUnexpected: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
    errorAnalysis: 'تعذر إنشاء التحليل بالذكاء الاصطناعي لهذا المقطع.',
    errorConfig: 'مفتاح API للذكاء الاصطناعي مفقود أو غير صالح.',
    retry: 'إعادة المحاولة',
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyAnalysis: 'نسخ التحليل',
    copiedAnalysis: 'تم نسخ التحليل',
    compare: 'مقارنة',
    closeCompare: 'إغلاق المقارنة',
    compareWith: 'مقارنة مع',
    loadingComparison: 'جاري تحميل الترجمة...',
    comparisonError: 'تعذر تحميل هذه الترجمة للمقارنة.',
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
    viewChapter: 'الإصحاح الكامل',
    hideChapter: 'إخفاء الإصحاح',
    loadingChapter: 'جاري تحميل الإصحاح الكامل...',
    chapterLoadError: 'تعذر تحميل سياق الإصحاح.',
    chapterClickHint: 'انقر على أي آية للانتقال إليها',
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
    invalidReference: 'يرجى إدخال رقم إصحاح وآية صالحين (حتى 20 آية كحد أقصى).',
  },
  zh: {
    title: 'ResuBiblia',
    subtitle: '清晰阅读圣经经文，仅在需要时按需生成 AI 研经解析',
    book: '书卷',
    version: '译本',
    chapter: '章',
    verse: '节',
    endVerse: '至',
    optionalShort: '可选',
    search: '阅读',
    quickSearchLabel: '快速经文查找（单节或经段）',
    quickSearchPlaceholder: '例如：约翰福音 3:16 或 诗篇 23:1-4',
    quickSearchError: '无法识别该引用，请尝试“约翰福音 3:16”或“诗篇 23:1-4”。',
    popularVerses: '精选经文',
    language: '语言',
    errorNotFound: '未找到经文或经段，请检查章节引用。',
    errorUnexpected: '发生意外错误，请重试。',
    errorAnalysis: '无法生成该经段的 AI 分析。',
    errorConfig: '服务器的 AI API 密钥缺失或无效。',
    retry: '重试',
    copy: '复制',
    copied: '已复制',
    copyAnalysis: '复制解析',
    copiedAnalysis: '已复制解析',
    compare: '对比译本',
    closeCompare: '关闭对比',
    compareWith: '对比译本',
    loadingComparison: '正在加载对比译本...',
    comparisonError: '无法加载该译本进行对比。',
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
    viewChapter: '完整章节',
    hideChapter: '收起章节',
    loadingChapter: '正在加载完整章节...',
    chapterLoadError: '无法加载完整章节内容。',
    chapterClickHint: '点击任意经文即可跳转阅读',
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
    invalidReference: '请输入有效的章和节编号（最多 20 节范围）。',
  },
};
