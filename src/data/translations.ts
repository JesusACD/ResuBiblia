import { BibleLanguage } from '../types/bible';

export interface Translations {
  title: string;
  subtitle: string;
  book: string;
  version: string;
  chapter: string;
  verse: string;
  search: string;
  language: string;
  errorNotFound: string;
  errorUnexpected: string;
  errorAnalysis: string;
  errorConfig: string;
  retry: string;
  copy: string;
  copied: string;
  previousVerse: string;
  nextVerse: string;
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
    subtitle: 'Find and understand Bible verses',
    book: 'Book',
    version: 'Version',
    chapter: 'Chapter',
    verse: 'Verse',
    search: 'Search',
    language: 'Language',
    errorNotFound: 'Verse not found. Please check the reference.',
    errorUnexpected: 'Unexpected error. Please try again.',
    errorAnalysis: 'Could not generate AI analysis for this verse.',
    errorConfig: 'Server AI API key is missing or invalid.',
    retry: 'Retry',
    copy: 'Copy verse',
    copied: 'Copied',
    previousVerse: 'Previous',
    nextVerse: 'Next',
    summary: 'Summary',
    detailedExplanation: 'Detailed Explanation',
    historicalContext: 'Historical Context',
    culturalAspects: 'Cultural Aspects',
    practicalApplications: 'Practical Applications',
    loadingAnalysis: 'Analyzing verse...',
    enableDarkMode: 'Enable dark mode',
    enableLightMode: 'Enable light mode',
    invalidReference: 'Please enter a valid chapter and verse number.',
  },
  es: {
    title: 'ResuBiblia',
    subtitle: 'Encuentra y comprende versículos bíblicos',
    book: 'Libro',
    version: 'Versión',
    chapter: 'Capítulo',
    verse: 'Versículo',
    search: 'Buscar',
    language: 'Idioma',
    errorNotFound: 'Versículo no encontrado. Verifica la referencia.',
    errorUnexpected: 'Error inesperado. Intenta nuevamente.',
    errorAnalysis: 'No se pudo generar el análisis con IA para este versículo.',
    errorConfig: 'La clave API de IA del servidor falta o es inválida.',
    retry: 'Reintentar',
    copy: 'Copiar versículo',
    copied: 'Copiado',
    previousVerse: 'Anterior',
    nextVerse: 'Siguiente',
    summary: 'Resumen',
    detailedExplanation: 'Explicación Detallada',
    historicalContext: 'Contexto Histórico',
    culturalAspects: 'Aspectos Culturales',
    practicalApplications: 'Aplicaciones Prácticas',
    loadingAnalysis: 'Analizando el versículo...',
    enableDarkMode: 'Activar modo oscuro',
    enableLightMode: 'Activar modo claro',
    invalidReference: 'Ingresa un número válido de capítulo y versículo.',
  },
  pt: {
    title: 'ResuBiblia',
    subtitle: 'Encontre e compreenda versículos bíblicos',
    book: 'Livro',
    version: 'Versão',
    chapter: 'Capítulo',
    verse: 'Versículo',
    search: 'Buscar',
    language: 'Idioma',
    errorNotFound: 'Versículo não encontrado. Verifique a referência.',
    errorUnexpected: 'Erro inesperado. Tente novamente.',
    errorAnalysis: 'Não foi possível gerar a análise com IA para este versículo.',
    errorConfig: 'A chave de API de IA do servidor está ausente ou inválida.',
    retry: 'Tentar novamente',
    copy: 'Copiar versículo',
    copied: 'Copiado',
    previousVerse: 'Anterior',
    nextVerse: 'Próximo',
    summary: 'Resumo',
    detailedExplanation: 'Explicação Detallada',
    historicalContext: 'Contexto Histórico',
    culturalAspects: 'Aspectos Culturais',
    practicalApplications: 'Aplicações Práticas',
    loadingAnalysis: 'Analisando versículo...',
    enableDarkMode: 'Ativar modo escuro',
    enableLightMode: 'Ativar modo claro',
    invalidReference: 'Informe um número válido de capítulo e versículo.',
  },
  ar: {
    title: 'ريسوبيبليا',
    subtitle: 'ابحث وافهم آيات الكتاب المقدس',
    book: 'الكتاب',
    version: 'الترجمة',
    chapter: 'الإصحاح',
    verse: 'الآية',
    search: 'بحث',
    language: 'اللغة',
    errorNotFound: 'الآية غير موجودة. يرجى التحقق من المرجع.',
    errorUnexpected: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
    errorAnalysis: 'تعذر إنشاء التحليل بالذكاء الاصطناعي لهذه الآية.',
    errorConfig: 'مفتاح API للذكاء الاصطناعي مفقود أو غير صالح.',
    retry: 'إعادة المحاولة',
    copy: 'نسخ الآية',
    copied: 'تم النسخ',
    previousVerse: 'السابقة',
    nextVerse: 'التالية',
    summary: 'ملخص',
    detailedExplanation: 'شرح مفصل',
    historicalContext: 'السياق التاريخي',
    culturalAspects: 'الجوانب الثقافية',
    practicalApplications: 'التطبيقات العملية',
    loadingAnalysis: 'جاري تحليل الآية...',
    enableDarkMode: 'تفعيل الوضع الداكن',
    enableLightMode: 'تفعيل الوضع الفاتح',
    invalidReference: 'يرجى إدخال رقم إصحاح وآية صالحين.',
  },
  zh: {
    title: 'ResuBiblia',
    subtitle: '查找和理解圣经经文',
    book: '书卷',
    version: '译本',
    chapter: '章',
    verse: '节',
    search: '搜索',
    language: '语言',
    errorNotFound: '未找到经文，请检查章节引用。',
    errorUnexpected: '发生意外错误，请重试。',
    errorAnalysis: '无法生成该经文的 AI 分析。',
    errorConfig: '服务器的 AI API 密钥缺失或无效。',
    retry: '重试',
    copy: '复制经文',
    copied: '已复制',
    previousVerse: '上一节',
    nextVerse: '下一节',
    summary: '摘要',
    detailedExplanation: '详细解释',
    historicalContext: '历史背景',
    culturalAspects: '文化层面',
    practicalApplications: '实际应用',
    loadingAnalysis: '正在分析经文...',
    enableDarkMode: '启用深色模式',
    enableLightMode: '启用浅色模式',
    invalidReference: '请输入有效的章和节编号。',
  },
};
