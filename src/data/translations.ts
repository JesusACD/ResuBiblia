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
  createImage: string;
  visualizeScene: string;
  scenePanelTitle: string;
  sceneScopeLabel: string;
  sceneScopeChapter: string;
  sceneScopePassage: string;
  sceneDescription: string;
  sceneChapterDescription: string;
  sceneStyleLabel: string;
  sceneStylePainting: string;
  sceneStyleWatercolor: string;
  sceneStyleCinematic: string;
  sceneStyleEngraving: string;
  sceneGenerate: string;
  sceneGenerateChapter: string;
  sceneBadgeChapter: string;
  sceneBadgePassage: string;
  sceneLoading: string;
  sceneDisclaimer: string;
  sceneDownload: string;
  sceneError: string;
  sceneConfigError: string;
  changePassage: string;
  library: string;
  tabPassage: string;
  tabChapter: string;
  tabCompare: string;
  eraGuideTitle: string;
  eraGuideSubtitle: string;
  tabHistoryShort: string;
  tabCultureShort: string;
  tabPracticalShort: string;
  imageModalTitle: string;
  imageTheme: string;
  imageFormat: string;
  formatSquare: string;
  formatStory: string;
  downloadPng: string;
  copyImage: string;
  imageCopied: string;
  themeIndigo: string;
  themeParchment: string;
  themeEmerald: string;
  themeSunset: string;
  dailyVerseTitle: string;
  studyDailyVerse: string;
  loadingDailyVerse: string;
  close: string;
  listen: string;
  listenAnalysis: string;
  loadingAudio: string;
  voiceLabel: string;
  neuralVoicesGroup: string;
  browserVoicesGroup: string;
  pauseAudio: string;
  resumeAudio: string;
  stopAudio: string;
  speechSpeed: string;
  decreaseFontSize: string;
  increaseFontSize: string;
  readingSize: string;
  favorite: string;
  favorited: string;
  favoritesTab: string;
  recentTab: string;
  emptyFavorites: string;
  emptyRecent: string;
  clearHistory: string;
  previousVerse: string;
  nextVerse: string;
  previousChapter: string;
  nextChapter: string;
  pageTurnShortcutHint: string;
  viewChapter: string;
  hideChapter: string;
  loadingChapter: string;
  chapterLoadError: string;
  chapterClickHint: string;
  listenChapter: string;
  readingVerseLabel: string;
  aiStudyTitle: string;
  aiStudyDescription: string;
  analysisModeLabel: string;
  analysisModeSimple: string;
  analysisModeSimpleDesc: string;
  analysisModeDeep: string;
  analysisModeDeepDesc: string;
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
  highlightLabel: string;
  highlightGold: string;
  highlightCrimson: string;
  highlightOlive: string;
  highlightSapphire: string;
  clearHighlight: string;
  marginNoteTitle: string;
  addMarginNote: string;
  editMarginNote: string;
  marginNotePlaceholder: string;
  saveNote: string;
  cancel: string;
  deleteNote: string;
  notesTab: string;
  emptyNotes: string;
  filterAllNotes: string;
  exportNotes: string;
  importNotes: string;
  importSuccess: string;
  importError: string;
  topicsTitle: string;
  topicsSubtitle: string;
  topicsSearchPlaceholder: string;
  topicsEmpty: string;
  topicsTabReference: string;
  topicsTabTopic: string;
  topicsInlineHeader: string;
  voiceSearchStart: string;
  voiceSearchStop: string;
  voiceListening: string;
  voiceTranscribing: string;
  voiceErrorPermission: string;
  voiceErrorNoSpeech: string;
  voiceErrorSilentMic: string;
  voiceErrorSilentMicWithDevice: string;
  voiceErrorGeneric: string;
  eraCardSpeaker: string;
  eraCardAudience: string;
  eraCardEra: string;
  eraCardLocation: string;
  eraCardRelatedTitle: string;
  regenerateAnalysis: string;
  installApp: string;
  installAppTitle: string;
  offlineBanner: string;
  readingPlansTitle: string;
  readingPlansSubtitle: string;
  planTodayLabel: string;
  planOpenToday: string;
  planStart: string;
  planContinue: string;
  planCompleted: string;
  planReset: string;
  planDaysUnit: string;
  planDayLabel: string;
  planShowDays: string;
  planHideDays: string;
  planMarkDone: string;
  planMarkedDone: string;
  planNextDay: string;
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
    createImage: 'Image',
    visualizeScene: 'AI Scene',
    scenePanelTitle: 'Visual Biblical Scene (AI)',
    sceneScopeLabel: 'Illustration scope',
    sceneScopeChapter: 'Chapter',
    sceneScopePassage: 'This passage',
    sceneDescription:
      'Generate a respectful artistic illustration depicting the historical event or imagery behind this passage on demand.',
    sceneChapterDescription:
      'Generate one master illustration for this whole chapter on demand. It stays with you as you read or listen through every verse without extra quota.',
    sceneStyleLabel: 'Art style',
    sceneStylePainting: 'Classic painting',
    sceneStyleWatercolor: 'Watercolor',
    sceneStyleCinematic: 'Cinematic',
    sceneStyleEngraving: 'Classic engraving',
    sceneGenerate: 'Visualize passage',
    sceneGenerateChapter: 'Illustrate chapter',
    sceneBadgeChapter: 'Chapter plate',
    sceneBadgePassage: 'Passage scene',
    sceneLoading: 'Composing historical scene and generating illustration...',
    sceneDisclaimer: 'Artistic AI representation inspired by the passage.',
    sceneDownload: 'Download scene',
    sceneError: 'Could not generate the scene illustration. Please try again.',
    sceneConfigError:
      'To generate visual scenes, configure CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (free daily tier) in your server environment.',
    changePassage: 'Choose passage',
    library: 'Library',
    tabPassage: 'Passage',
    tabChapter: 'Full chapter',
    tabCompare: 'Compare',
    eraGuideTitle: 'Guide to This Era',
    eraGuideSubtitle: 'Visual moment & clear explanation while you read or listen',
    tabHistoryShort: 'History',
    tabCultureShort: 'Culture',
    tabPracticalShort: 'For today',
    imageModalTitle: 'Create shareable verse card',
    imageTheme: 'Style',
    imageFormat: 'Format',
    formatSquare: 'Square (1:1)',
    formatStory: 'Story (9:16)',
    downloadPng: 'Download PNG',
    copyImage: 'Copy image',
    imageCopied: 'Image copied',
    themeIndigo: 'Indigo Night',
    themeParchment: 'Warm Parchment',
    themeEmerald: 'Deep Forest',
    themeSunset: 'Sunset Glow',
    dailyVerseTitle: 'Verse of the Day',
    studyDailyVerse: 'Study this verse',
    loadingDailyVerse: 'Loading Verse of the Day...',
    close: 'Close',
    listen: 'Listen',
    listenAnalysis: 'Listen',
    loadingAudio: 'Preparing voice...',
    voiceLabel: 'Voice',
    neuralVoicesGroup: 'Neural Voices (HD)',
    browserVoicesGroup: 'Browser Voices',
    pauseAudio: 'Pause',
    resumeAudio: 'Resume',
    stopAudio: 'Stop',
    speechSpeed: 'Speed',
    decreaseFontSize: 'Decrease text size',
    increaseFontSize: 'Increase text size',
    readingSize: 'Text size',
    favorite: 'Save',
    favorited: 'Saved',
    favoritesTab: 'Favorites',
    recentTab: 'Recent',
    emptyFavorites: 'Your saved verses will appear here.',
    emptyRecent: 'Your recently read verses will appear here.',
    clearHistory: 'Clear',
    previousVerse: 'Previous',
    nextVerse: 'Next',
    previousChapter: 'Prev ch.',
    nextChapter: 'Next ch.',
    pageTurnShortcutHint: '← / → or swipe',
    viewChapter: 'Full chapter',
    hideChapter: 'Hide chapter',
    loadingChapter: 'Loading full chapter...',
    chapterLoadError: 'Could not load chapter context.',
    chapterClickHint: 'Click any verse to jump to it',
    listenChapter: 'Listen to chapter',
    readingVerseLabel: 'Reading v.',
    aiStudyTitle: 'AI Study & Summary',
    aiStudyDescription:
      'Generate a concise summary, historical context, cultural background, and practical applications on demand.',
    analysisModeLabel: 'Explanation style',
    analysisModeSimple: 'Easy to understand',
    analysisModeSimpleDesc:
      'Plain, everyday words and short sentences that anyone can understand—no technical or academic jargon.',
    analysisModeDeep: 'Deep study',
    analysisModeDeepDesc:
      'Detailed historical, cultural, and theological study with deeper biblical context.',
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
    highlightLabel: 'Highlight ink',
    highlightGold: 'Antique gold',
    highlightCrimson: 'Crimson',
    highlightOlive: 'Olive',
    highlightSapphire: 'Sapphire',
    clearHighlight: 'Remove highlight',
    marginNoteTitle: 'Margin note',
    addMarginNote: 'Add margin note',
    editMarginNote: 'Edit note',
    marginNotePlaceholder: 'Write a personal reflection, prayer, or study note in the margin...',
    saveNote: 'Save note',
    cancel: 'Cancel',
    deleteNote: 'Delete note',
    notesTab: 'Notes',
    emptyNotes: 'Your highlighted verses and margin notes will appear here.',
    filterAllNotes: 'All',
    exportNotes: 'Export backup',
    importNotes: 'Import',
    importSuccess: 'Notes restored successfully.',
    importError: 'Could not import that file. Choose a valid ResuBiblia JSON backup.',
    topicsTitle: 'Search by Topic or Life Moment',
    topicsSubtitle: 'No need to remember a chapter—choose what you are going through today',
    topicsSearchPlaceholder: 'How are you feeling? e.g. anxiety, forgiveness, strength, family...',
    topicsEmpty: 'No matching topic found. Try words like peace, fear, hope, or wisdom.',
    topicsTabReference: 'By citation',
    topicsTabTopic: 'By topic',
    topicsInlineHeader: 'Matching life topics',
    voiceSearchStart: 'Search by voice',
    voiceSearchStop: 'Stop listening',
    voiceListening: 'Listening... say a verse or life topic',
    voiceTranscribing: 'Understanding your voice...',
    voiceErrorPermission: 'Please allow microphone access in your browser to use voice search.',
    voiceErrorNoSpeech: 'No speech detected. Tap the microphone and try again.',
    voiceErrorSilentMic:
      'Your microphone sent zero audio signal. Check that it is not muted or select the right microphone in browser/system settings.',
    voiceErrorSilentMicWithDevice:
      'The active microphone ("{device}") sent no audio signal. Check if it is muted or switch microphone in browser/Windows settings.',
    voiceErrorGeneric: 'Could not start voice recognition. Please try again.',
    eraCardSpeaker: 'Who speaks',
    eraCardAudience: 'To whom',
    eraCardEra: 'Era',
    eraCardLocation: 'Place',
    eraCardRelatedTitle: 'Related passages',
    regenerateAnalysis: 'Refresh study',
    installApp: 'Install',
    installAppTitle: 'Install ResuBiblia as an app',
    offlineBanner: 'Offline mode · You can still read your cached verses, favorites, notes, and saved study summaries.',
    readingPlansTitle: 'Guided Reading Plans',
    readingPlansSubtitle: 'Short reading journeys with a bookmark that remembers your exact chapter',
    planTodayLabel: 'Today’s bookmark',
    planOpenToday: 'Open today’s reading',
    planStart: 'Start plan',
    planContinue: 'Continue',
    planCompleted: 'Completed',
    planReset: 'Restart',
    planDaysUnit: 'days',
    planDayLabel: 'Day',
    planShowDays: 'View days',
    planHideDays: 'Hide days',
    planMarkDone: 'Mark day as read',
    planMarkedDone: 'Day read',
    planNextDay: 'Next day',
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
    createImage: 'Imagen',
    visualizeScene: 'Escena IA',
    scenePanelTitle: 'Visualizar escena bíblica (IA)',
    sceneScopeLabel: 'Alcance de la ilustración',
    sceneScopeChapter: 'Capítulo',
    sceneScopePassage: 'Este pasaje',
    sceneDescription:
      'Genera bajo demanda una ilustración artística respetuosa enfocada específicamente en este versículo o pasaje.',
    sceneChapterDescription:
      'Genera bajo demanda una lámina maestra para todo este capítulo. Te acompaña mientras lees o escuchas cada versículo sin gastar cuota extra.',
    sceneStyleLabel: 'Estilo artístico',
    sceneStylePainting: 'Pintura clásica',
    sceneStyleWatercolor: 'Acuarela',
    sceneStyleCinematic: 'Cinematográfico',
    sceneStyleEngraving: 'Grabado clásico',
    sceneGenerate: 'Ilustrar este pasaje',
    sceneGenerateChapter: 'Ilustrar capítulo',
    sceneBadgeChapter: 'Lámina del capítulo',
    sceneBadgePassage: 'Escena del pasaje',
    sceneLoading: 'Imaginando la escena histórica y generando la ilustración...',
    sceneDisclaimer: 'Representación artística generada por IA inspirada en el pasaje.',
    sceneDownload: 'Descargar escena',
    sceneError: 'No se pudo generar la ilustración de la escena. Intenta nuevamente.',
    sceneConfigError:
      'Para generar escenas visuales, configura CLOUDFLARE_ACCOUNT_ID y CLOUDFLARE_API_TOKEN (capa gratuita diaria) en tu archivo .env del servidor.',
    changePassage: 'Cambiar pasaje',
    library: 'Biblioteca',
    tabPassage: 'Pasaje',
    tabChapter: 'Capítulo',
    tabCompare: 'Comparar',
    eraGuideTitle: 'Guía de esa Era',
    eraGuideSubtitle: 'Escena visual y explicación clara mientras lees o escuchas',
    tabHistoryShort: 'Historia',
    tabCultureShort: 'Cultura',
    tabPracticalShort: 'Para hoy',
    imageModalTitle: 'Crear imagen para compartir',
    imageTheme: 'Estilo',
    imageFormat: 'Formato',
    formatSquare: 'Cuadrado (1:1)',
    formatStory: 'Historia (9:16)',
    downloadPng: 'Descargar PNG',
    copyImage: 'Copiar imagen',
    imageCopied: 'Imagen copiada',
    themeIndigo: 'Noche Índigo',
    themeParchment: 'Pergamino',
    themeEmerald: 'Bosque',
    themeSunset: 'Atardecer',
    dailyVerseTitle: 'Versículo del día',
    studyDailyVerse: 'Estudiar este versículo',
    loadingDailyVerse: 'Cargando versículo del día...',
    close: 'Cerrar',
    listen: 'Escuchar',
    listenAnalysis: 'Escuchar',
    loadingAudio: 'Preparando voz...',
    voiceLabel: 'Voz',
    neuralVoicesGroup: 'Voces Neurales (HD)',
    browserVoicesGroup: 'Voces del navegador',
    pauseAudio: 'Pausar',
    resumeAudio: 'Reanudar',
    stopAudio: 'Detener',
    speechSpeed: 'Velocidad',
    decreaseFontSize: 'Reducir tamaño de texto',
    increaseFontSize: 'Aumentar tamaño de texto',
    readingSize: 'Tamaño de lectura',
    favorite: 'Guardar',
    favorited: 'Guardado',
    favoritesTab: 'Favoritos',
    recentTab: 'Recientes',
    emptyFavorites: 'Tus versículos guardados aparecerán aquí.',
    emptyRecent: 'Los versículos que consultes aparecerán aquí.',
    clearHistory: 'Limpiar',
    previousVerse: 'Anterior',
    nextVerse: 'Siguiente',
    previousChapter: 'Cap. anterior',
    nextChapter: 'Cap. siguiente',
    pageTurnShortcutHint: '← / → o desliza',
    viewChapter: 'Capítulo completo',
    hideChapter: 'Ocultar capítulo',
    loadingChapter: 'Cargando capítulo completo...',
    chapterLoadError: 'No se pudo cargar el contexto del capítulo.',
    chapterClickHint: 'Haz clic en un versículo para ir o saltar la lectura',
    listenChapter: 'Escuchar capítulo',
    readingVerseLabel: 'Leyendo v.',
    aiStudyTitle: 'Resumen y Estudio con IA',
    aiStudyDescription:
      'Genera bajo demanda un resumen conciso, contexto histórico, aspectos culturales y aplicaciones prácticas sin gastar tokens automáticamente.',
    analysisModeLabel: 'Nivel de explicación',
    analysisModeSimple: 'Fácil de entender',
    analysisModeSimpleDesc:
      'Explicado con palabras sencillas y cotidianas que cualquier persona puede entender, sin términos difíciles ni académicos.',
    analysisModeDeep: 'Estudio profundo',
    analysisModeDeepDesc:
      'Análisis histórico, cultural y teológico más detallado para profundizar en el pasaje.',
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
    highlightLabel: 'Tinta de subrayado',
    highlightGold: 'Oro antiguo',
    highlightCrimson: 'Carmesí',
    highlightOlive: 'Oliva',
    highlightSapphire: 'Zafiro',
    clearHighlight: 'Quitar subrayado',
    marginNoteTitle: 'Nota al margen',
    addMarginNote: 'Anotar al margen',
    editMarginNote: 'Editar nota',
    marginNotePlaceholder: 'Escribe una reflexión personal, oración o apunte al margen...',
    saveNote: 'Guardar nota',
    cancel: 'Cancelar',
    deleteNote: 'Eliminar nota',
    notesTab: 'Notas',
    emptyNotes: 'Tus versículos subrayados y notas al margen aparecerán aquí.',
    filterAllNotes: 'Todas',
    exportNotes: 'Exportar respaldo',
    importNotes: 'Importar',
    importSuccess: 'Notas importadas correctamente.',
    importError: 'No se pudo importar el archivo. Selecciona un respaldo JSON válido de ResuBiblia.',
    topicsTitle: 'Buscar por tema o situación de vida',
    topicsSubtitle: 'Sin saber la cita exacta: elige lo que estás viviendo hoy',
    topicsSearchPlaceholder: '¿Qué buscas o cómo te sientes? Ej. ansiedad, perdón, miedo, familia...',
    topicsEmpty: 'No encontramos ese tema. Prueba palabras como paz, miedo, perdón o esperanza.',
    topicsTabReference: 'Por cita',
    topicsTabTopic: 'Por tema',
    topicsInlineHeader: 'Temas relacionados',
    voiceSearchStart: 'Buscar por voz',
    voiceSearchStop: 'Detener micrófono',
    voiceListening: 'Escuchando... di una cita o cómo te sientes',
    voiceTranscribing: 'Entendiendo tu voz...',
    voiceErrorPermission: 'Permite el acceso al micrófono en tu navegador para buscar por voz.',
    voiceErrorNoSpeech: 'No se detectó voz. Pulsa el micrófono e intenta hablar de nuevo.',
    voiceErrorSilentMic:
      'Tu micrófono no envió señal de audio. Revisa que no esté silenciado o elige otro micrófono en los ajustes del navegador/Windows.',
    voiceErrorSilentMicWithDevice:
      'El micrófono activo («{device}») no envió señal de audio. Revisa si está silenciado o cámbialo en los ajustes de micrófono del navegador/Windows.',
    voiceErrorGeneric: 'No se pudo iniciar el reconocimiento de voz. Intenta nuevamente.',
    eraCardSpeaker: 'Quién habla',
    eraCardAudience: 'A quién',
    eraCardEra: 'Época',
    eraCardLocation: 'Lugar',
    eraCardRelatedTitle: 'Pasajes relacionados',
    regenerateAnalysis: 'Actualizar estudio',
    installApp: 'Instalar',
    installAppTitle: 'Instalar ResuBiblia como aplicación',
    offlineBanner: 'Modo sin conexión · Puedes seguir leyendo tus versículos, favoritos, notas y resúmenes guardados.',
    readingPlansTitle: 'Planes de lectura con marcapáginas',
    readingPlansSubtitle: 'Rutas guiadas cortas que recuerdan exactamente en qué capítulo te quedaste',
    planTodayLabel: 'Tu marcapáginas de hoy',
    planOpenToday: 'Abrir lectura de hoy',
    planStart: 'Comenzar plan',
    planContinue: 'Continuar',
    planCompleted: 'Completado',
    planReset: 'Reiniciar',
    planDaysUnit: 'días',
    planDayLabel: 'Día',
    planShowDays: 'Ver días',
    planHideDays: 'Ocultar días',
    planMarkDone: 'Marcar día leído',
    planMarkedDone: 'Día leído',
    planNextDay: 'Siguiente día',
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
    createImage: 'Imagem',
    visualizeScene: 'Cena IA',
    scenePanelTitle: 'Visualizar cena bíblica (IA)',
    sceneScopeLabel: 'Escopo da ilustração',
    sceneScopeChapter: 'Capítulo',
    sceneScopePassage: 'Esta passagem',
    sceneDescription:
      'Gere sob demanda uma ilustração artística respeitosa focada especificamente neste versículo ou passagem.',
    sceneChapterDescription:
      'Gere sob demanda uma lâmina principal para todo este capítulo. Ela acompanha sua leitura ou escuta em cada versículo sem gastar cota extra.',
    sceneStyleLabel: 'Estilo artístico',
    sceneStylePainting: 'Pintura clássica',
    sceneStyleWatercolor: 'Aquarela',
    sceneStyleCinematic: 'Cinematográfico',
    sceneStyleEngraving: 'Gravura clássica',
    sceneGenerate: 'Ilustrar passagem',
    sceneGenerateChapter: 'Ilustrar capítulo',
    sceneBadgeChapter: 'Lâmina do capítulo',
    sceneBadgePassage: 'Cena da passagem',
    sceneLoading: 'Compondo a cena histórica e gerando a ilustração...',
    sceneDisclaimer: 'Representação artística gerada por IA inspirada na passagem.',
    sceneDownload: 'Baixar cena',
    sceneError: 'Não foi possível gerar a ilustração da cena. Tente novamente.',
    sceneConfigError:
      'Para gerar cenas visuais, configure CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN (plano gratuito diário) no servidor.',
    changePassage: 'Trocar passagem',
    library: 'Biblioteca',
    tabPassage: 'Passagem',
    tabChapter: 'Capítulo',
    tabCompare: 'Comparar',
    eraGuideTitle: 'Guia desta Era',
    eraGuideSubtitle: 'Cena visual e explicação clara enquanto você lê ou ouve',
    tabHistoryShort: 'História',
    tabCultureShort: 'Cultura',
    tabPracticalShort: 'Para hoje',
    imageModalTitle: 'Criar imagem para compartilhar',
    imageTheme: 'Estilo',
    imageFormat: 'Formato',
    formatSquare: 'Quadrado (1:1)',
    formatStory: 'Story (9:16)',
    downloadPng: 'Baixar PNG',
    copyImage: 'Copiar imagem',
    imageCopied: 'Imagem copiada',
    themeIndigo: 'Noite Índigo',
    themeParchment: 'Pergaminho',
    themeEmerald: 'Floresta',
    themeSunset: 'Pôr do Sol',
    dailyVerseTitle: 'Versículo do dia',
    studyDailyVerse: 'Estudar este versículo',
    loadingDailyVerse: 'Carregando versículo do dia...',
    close: 'Fechar',
    listen: 'Ouvir',
    listenAnalysis: 'Ouvir',
    loadingAudio: 'Preparando voz...',
    voiceLabel: 'Voz',
    neuralVoicesGroup: 'Vozes Neurais (HD)',
    browserVoicesGroup: 'Vozes do navegador',
    pauseAudio: 'Pausar',
    resumeAudio: 'Retomar',
    stopAudio: 'Parar',
    speechSpeed: 'Velocidade',
    decreaseFontSize: 'Diminuir tamanho do texto',
    increaseFontSize: 'Aumentar tamanho do texto',
    readingSize: 'Tamanho da leitura',
    favorite: 'Salvar',
    favorited: 'Salvo',
    favoritesTab: 'Favoritos',
    recentTab: 'Recentes',
    emptyFavorites: 'Seus versículos salvos aparecerão aqui.',
    emptyRecent: 'Os versículos consultados recentemente aparecerão aqui.',
    clearHistory: 'Limpar',
    previousVerse: 'Anterior',
    nextVerse: 'Próximo',
    previousChapter: 'Cap. anterior',
    nextChapter: 'Próx. cap.',
    pageTurnShortcutHint: '← / → ou deslize',
    viewChapter: 'Capítulo completo',
    hideChapter: 'Ocultar capítulo',
    loadingChapter: 'Carregando capítulo completo...',
    chapterLoadError: 'Não foi possível carregar o contexto do capítulo.',
    chapterClickHint: 'Clique em um versículo para ir ou pular a leitura',
    listenChapter: 'Ouvir capítulo',
    readingVerseLabel: 'Lendo v.',
    aiStudyTitle: 'Resumo e Estudo com IA',
    aiStudyDescription:
      'Gere sob demanda um resumo conciso, contexto histórico, aspectos culturais e aplicações práticas sem gastar tokens automaticamente.',
    analysisModeLabel: 'Nível da explicação',
    analysisModeSimple: 'Fácil de entender',
    analysisModeSimpleDesc:
      'Explicado com palavras simples do dia a dia que qualquer pessoa entende, sem termos difíceis ou acadêmicos.',
    analysisModeDeep: 'Estudo profundo',
    analysisModeDeepDesc:
      'Análise histórica, cultural e teológica mais detalhada para aprofundar na passagem.',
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
    highlightLabel: 'Tinta de destaque',
    highlightGold: 'Ouro antigo',
    highlightCrimson: 'Carmesim',
    highlightOlive: 'Oliva',
    highlightSapphire: 'Safira',
    clearHighlight: 'Remover destaque',
    marginNoteTitle: 'Nota à margem',
    addMarginNote: 'Anotar à margem',
    editMarginNote: 'Editar nota',
    marginNotePlaceholder: 'Escreva uma reflexão pessoal, oração ou anotação à margem...',
    saveNote: 'Salvar nota',
    cancel: 'Cancelar',
    deleteNote: 'Excluir nota',
    notesTab: 'Notas',
    emptyNotes: 'Seus versículos destacados e notas à margem aparecerão aqui.',
    filterAllNotes: 'Todas',
    exportNotes: 'Exportar backup',
    importNotes: 'Importar',
    importSuccess: 'Notas importadas com sucesso.',
    importError: 'Não foi possível importar o arquivo. Escolha um backup JSON válido do ResuBiblia.',
    topicsTitle: 'Buscar por tema ou momento de vida',
    topicsSubtitle: 'Sem precisar saber a referência: escolha o que você vive hoje',
    topicsSearchPlaceholder: 'Como você se sente? Ex. ansiedade, perdão, medo, família...',
    topicsEmpty: 'Nenhum tema encontrado. Tente palavras como paz, medo, esperança ou sabedoria.',
    topicsTabReference: 'Por citação',
    topicsTabTopic: 'Por tema',
    topicsInlineHeader: 'Temas relacionados',
    voiceSearchStart: 'Buscar por voz',
    voiceSearchStop: 'Parar microfone',
    voiceListening: 'Ouvindo... diga uma passagem ou tema',
    voiceTranscribing: 'Entendendo sua voz...',
    voiceErrorPermission: 'Permita o acesso ao microfone no navegador para buscar por voz.',
    voiceErrorNoSpeech: 'Nenhuma voz detectada. Toque no microfone e tente novamente.',
    voiceErrorSilentMic:
      'Seu microfone não enviou sinal de áudio. Verifique se está mudo ou escolha outro microfone no navegador/sistema.',
    voiceErrorSilentMicWithDevice:
      'O microfone ativo ("{device}") não enviou sinal de áudio. Verifique se está mudo ou troque de microfone no navegador/sistema.',
    voiceErrorGeneric: 'Não foi possível iniciar o reconhecimento de voz. Tente novamente.',
    eraCardSpeaker: 'Quem fala',
    eraCardAudience: 'Para quem',
    eraCardEra: 'Época',
    eraCardLocation: 'Lugar',
    eraCardRelatedTitle: 'Passagens relacionadas',
    regenerateAnalysis: 'Atualizar estudo',
    installApp: 'Instalar',
    installAppTitle: 'Instalar o ResuBiblia como aplicativo',
    offlineBanner: 'Modo offline · Você ainda pode ler seus versículos, favoritos, notas e resumos salvos.',
    readingPlansTitle: 'Planos de leitura com marcador',
    readingPlansSubtitle: 'Rotas guiadas curtas que lembram exatamente em qual capítulo você parou',
    planTodayLabel: 'Seu marcador de hoje',
    planOpenToday: 'Abrir leitura de hoje',
    planStart: 'Iniciar plano',
    planContinue: 'Continuar',
    planCompleted: 'Concluído',
    planReset: 'Reiniciar',
    planDaysUnit: 'dias',
    planDayLabel: 'Dia',
    planShowDays: 'Ver dias',
    planHideDays: 'Ocultar dias',
    planMarkDone: 'Marcar dia lido',
    planMarkedDone: 'Dia lido',
    planNextDay: 'Próximo dia',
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
    createImage: 'صورة',
    visualizeScene: 'مشهد بالذكاء',
    scenePanelTitle: 'تصوّر المشهد الكتابي (AI)',
    sceneScopeLabel: 'نطاق الرسم',
    sceneScopeChapter: 'الإصحاح',
    sceneScopePassage: 'هذا المقطع',
    sceneDescription:
      'أنشئ عند الطلب لوحة فنية محترمة تركز تحديداً على هذه الآية أو هذا المقطع.',
    sceneChapterDescription:
      'أنشئ عند الطلب لوحة رئيسية لهذا الإصحاح بالكامل لترافقك أثناء القراءة أو الاستماع دون استهلاك إضافي.',
    sceneStyleLabel: 'الأسلوب الفني',
    sceneStylePainting: 'لوحة كلاسيكية',
    sceneStyleWatercolor: 'ألوان مائية',
    sceneStyleCinematic: 'سينمائي',
    sceneStyleEngraving: 'نقش كلاسيكي',
    sceneGenerate: 'رسم هذا المقطع',
    sceneGenerateChapter: 'رسم الإصحاح',
    sceneBadgeChapter: 'لوحة الإصحاح',
    sceneBadgePassage: 'مشهد المقطع',
    sceneLoading: 'جاري إعداد المشهد التاريخي ورسم الصورة...',
    sceneDisclaimer: 'تصور فني مُنشأ بالذكاء الاصطناعي مستوحى من المقطع.',
    sceneDownload: 'تنزيل المشهد',
    sceneError: 'تعذر إنشاء صورة المشهد. يرجى المحاولة مرة أخرى.',
    sceneConfigError:
      'لإنشاء مشاهد مرئية، أضف CLOUDFLARE_ACCOUNT_ID و CLOUDFLARE_API_TOKEN (الباقة المجانية اليومية) في إعدادات الخادم.',
    changePassage: 'تغيير المقطع',
    library: 'المكتبة',
    tabPassage: 'المقطع',
    tabChapter: 'الإصحاح',
    tabCompare: 'مقارنة',
    eraGuideTitle: 'دليل تلك الحقبة',
    eraGuideSubtitle: 'مشهد بصري وشرح مبسط أثناء القراءة أو الاستماع',
    tabHistoryShort: 'التاريخ',
    tabCultureShort: 'الثقافة',
    tabPracticalShort: 'لحياتك اليوم',
    imageModalTitle: 'إنشاء بطاقة صورة للمشاركة',
    imageTheme: 'النمط',
    imageFormat: 'المقاس',
    formatSquare: 'مربع (1:1)',
    formatStory: 'قصة (9:16)',
    downloadPng: 'تنزيل PNG',
    copyImage: 'نسخ الصورة',
    imageCopied: 'تم نسخ الصورة',
    themeIndigo: 'ليل نيلي',
    themeParchment: 'رق دافئ',
    themeEmerald: 'غابة هادئة',
    themeSunset: 'غروب',
    dailyVerseTitle: 'آية اليوم',
    studyDailyVerse: 'دراسة هذه الآية',
    loadingDailyVerse: 'جاري تحميل آية اليوم...',
    close: 'إغلاق',
    listen: 'استماع',
    listenAnalysis: 'استماع',
    loadingAudio: 'جاري تجهيز الصوت...',
    voiceLabel: 'الصوت',
    neuralVoicesGroup: 'أصوات عصبية (HD)',
    browserVoicesGroup: 'أصوات المتصفح',
    pauseAudio: 'إيقاف مؤقت',
    resumeAudio: 'متابعة',
    stopAudio: 'إيقاف',
    speechSpeed: 'السرعة',
    decreaseFontSize: 'تصغير حجم الخط',
    increaseFontSize: 'تكبير حجم الخط',
    readingSize: 'حجم النص',
    favorite: 'حفظ',
    favorited: 'محفوظة',
    favoritesTab: 'المفضلة',
    recentTab: 'الأخيرة',
    emptyFavorites: 'ستظهر الآيات المحفوظة هنا.',
    emptyRecent: 'ستظهر الآيات التي قرأتها مؤخرًا هنا.',
    clearHistory: 'مسح',
    previousVerse: 'السابقة',
    nextVerse: 'التالية',
    previousChapter: 'الإصحاح السابق',
    nextChapter: 'الإصحاح التالي',
    pageTurnShortcutHint: '← / → أو اسحب',
    viewChapter: 'الإصحاح الكامل',
    hideChapter: 'إخفاء الإصحاح',
    loadingChapter: 'جاري تحميل الإصحاح الكامل...',
    chapterLoadError: 'تعذر تحميل سياق الإصحاح.',
    chapterClickHint: 'انقر على أي آية للانتقال أو متابعة الاستماع منها',
    listenChapter: 'استماع للإصحاح',
    readingVerseLabel: 'قراءة آية',
    aiStudyTitle: 'ملخص ودراسة بالذكاء الاصطناعي',
    aiStudyDescription:
      'أنشئ عند الطلب ملخصًا موجزًا وسياقًا تاريخيًا وجوانب ثقافية وتطبيقات عملية دون استهلاك تلقائي للرصيد.',
    analysisModeLabel: 'أسلوب الشرح',
    analysisModeSimple: 'سهل الفهم',
    analysisModeSimpleDesc:
      'شرح بكلمات يومية بسيطة وجمل قصيرة يفهمها الجميع دون مصطلحات معقدة أو أكاديمية.',
    analysisModeDeep: 'دراسة معمقة',
    analysisModeDeepDesc:
      'تحليل تاريخي وثقافي ولاهوتي مفصل لفهم أعمق للمقطع الكتابي.',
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
    highlightLabel: 'حبر التمييز',
    highlightGold: 'ذهبي عتيق',
    highlightCrimson: 'قرمزي',
    highlightOlive: 'زيتوني',
    highlightSapphire: 'ياقوتي',
    clearHighlight: 'إزالة التمييز',
    marginNoteTitle: 'ملاحظة هامشية',
    addMarginNote: 'إضافة ملاحظة',
    editMarginNote: 'تعديل الملاحظة',
    marginNotePlaceholder: 'اكتب تأملاً شخصياً أو دعاءً أو ملاحظة دراسة في الهامش...',
    saveNote: 'حفظ الملاحظة',
    cancel: 'إلغاء',
    deleteNote: 'حذف الملاحظة',
    notesTab: 'الملاحظات',
    emptyNotes: 'ستظهر هنا الآيات المميزة وملاحظاتك الهامشية.',
    filterAllNotes: 'الكل',
    exportNotes: 'تصدير نسخة',
    importNotes: 'استيراد',
    importSuccess: 'تم استيراد الملاحظات بنجاح.',
    importError: 'تعذر استيراد الملف. اختر ملف نسخ احتياطي JSON صالحاً من ResuBiblia.',
    topicsTitle: 'البحث حسب الموضوع أو موقف الحياة',
    topicsSubtitle: 'دون الحاجة لحفظ رقم الآية: اختر ما تمر به اليوم',
    topicsSearchPlaceholder: 'بماذا تشعر اليوم؟ مثلاً: قلق، مغفرة، خوف، أسرة...',
    topicsEmpty: 'لم نجد موضوعاً مطابقاً. جرّب كلمات مثل: سلام، خوف، رجاء، حكمة.',
    topicsTabReference: 'بالمرجع',
    topicsTabTopic: 'بالموضوع',
    topicsInlineHeader: 'مواضيع ذات صلة',
    voiceSearchStart: 'البحث بالصوت',
    voiceSearchStop: 'إيقاف الاستماع',
    voiceListening: 'جاري الاستماع... اذكر آية أو موضوعاً',
    voiceTranscribing: 'جاري فهم صوتك...',
    voiceErrorPermission: 'يرجى السماح بالوصول إلى الميكروفون لاستخدام البحث الصوتي.',
    voiceErrorNoSpeech: 'لم يُسمع صوت. اضغط على الميكروفون وحاول مرة أخرى.',
    voiceErrorSilentMic:
      'لم يُرسل الميكروفون أي إشارة صوتية. تأكد من عدم كتمه أو اختر الميكروفون الصحيح في الإعدادات.',
    voiceErrorSilentMicWithDevice:
      'الميكروفون النشط ("{device}") لم يرسل إشارة صوتية. تأكد من عدم كتمه أو غيّر الميكروفون من الإعدادات.',
    voiceErrorGeneric: 'تعذر بدء التعرف على الصوت. حاول مرة أخرى.',
    eraCardSpeaker: 'المتحدث',
    eraCardAudience: 'المخاطَب',
    eraCardEra: 'الحقبة',
    eraCardLocation: 'المكان',
    eraCardRelatedTitle: 'مقاطع مرتبطة',
    regenerateAnalysis: 'تحديث الدراسة',
    installApp: 'تثبيت',
    installAppTitle: 'تثبيت ريسوبيبليا كتطبيق',
    offlineBanner: 'وضع عدم الاتصال · يمكنك متابعة قراءة الآيات والمفضلة والملاحظات والملخصات المحفوظة.',
    readingPlansTitle: 'خطط القراءة مع علامة مرجعية',
    readingPlansSubtitle: 'مسارات قراءة قصيرة تحفظ تلقائياً الإصحاح الذي توقفت عنده',
    planTodayLabel: 'قراءة اليوم المحفوظة',
    planOpenToday: 'فتح قراءة اليوم',
    planStart: 'بدء الخطة',
    planContinue: 'متابعة',
    planCompleted: 'مكتمل',
    planReset: 'إعادة البدء',
    planDaysUnit: 'أيام',
    planDayLabel: 'اليوم',
    planShowDays: 'عرض الأيام',
    planHideDays: 'إخفاء الأيام',
    planMarkDone: 'تحديد كمقروء',
    planMarkedDone: 'تمت القراءة',
    planNextDay: 'اليوم التالي',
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
    createImage: '生成图片',
    visualizeScene: 'AI 场景画',
    scenePanelTitle: '经文场景可视化 (AI)',
    sceneScopeLabel: '插图范围',
    sceneScopeChapter: '整章',
    sceneScopePassage: '当前经文',
    sceneDescription:
      '按需生成一幅尊重历史背景的艺术插画，专注呈现这一节或这一段经文的画面。',
    sceneChapterDescription:
      '按需为整章生成一幅主插画；在阅读或聆听本章各节时持续陪伴，无需重复消耗额度。',
    sceneStyleLabel: '艺术风格',
    sceneStylePainting: '古典油画',
    sceneStyleWatercolor: '温润水彩',
    sceneStyleCinematic: '电影纪实',
    sceneStyleEngraving: '经典版画',
    sceneGenerate: '绘制当前经文',
    sceneGenerateChapter: '绘制整章插画',
    sceneBadgeChapter: '整章主画',
    sceneBadgePassage: '经文场景',
    sceneLoading: '正在构思历史场景并绘制插画...',
    sceneDisclaimer: '由 AI 根据经文创作的艺术表现画面。',
    sceneDownload: '下载插画',
    sceneError: '无法生成该场景插画，请重试。',
    sceneConfigError:
      '如需生成场景插画，请在服务器 .env 中配置 CLOUDFLARE_ACCOUNT_ID 与 CLOUDFLARE_API_TOKEN（每日免费额度）。',
    changePassage: '切换经文',
    library: '经文库',
    tabPassage: '经文',
    tabChapter: '整章',
    tabCompare: '对比',
    eraGuideTitle: '时代背景导读',
    eraGuideSubtitle: '边读边听，直观了解当时的场景与含义',
    tabHistoryShort: '历史背景',
    tabCultureShort: '当时文化',
    tabPracticalShort: '今日应用',
    imageModalTitle: '制作可分享的经文卡片',
    imageTheme: '主题风格',
    imageFormat: '尺寸比例',
    formatSquare: '方形 (1:1)',
    formatStory: '竖屏 (9:16)',
    downloadPng: '下载 PNG',
    copyImage: '复制图片',
    imageCopied: '图片已复制',
    themeIndigo: '夜色靛蓝',
    themeParchment: '暖色羊皮纸',
    themeEmerald: '静谧森林',
    themeSunset: '晚霞余晖',
    dailyVerseTitle: '每日经文',
    studyDailyVerse: '研读此经文',
    loadingDailyVerse: '正在加载每日经文...',
    close: '关闭',
    listen: '朗读',
    listenAnalysis: '朗读',
    loadingAudio: '正在准备语音...',
    voiceLabel: '语音',
    neuralVoicesGroup: '神经网络语音 (HD)',
    browserVoicesGroup: '浏览器内置语音',
    pauseAudio: '暂停',
    resumeAudio: '继续',
    stopAudio: '停止',
    speechSpeed: '语速',
    decreaseFontSize: '减小字体',
    increaseFontSize: '增大字体',
    readingSize: '字体大小',
    favorite: '收藏',
    favorited: '已收藏',
    favoritesTab: '收藏夹',
    recentTab: '最近阅读',
    emptyFavorites: '你收藏的经文会显示在这里。',
    emptyRecent: '你最近查阅的经文会显示在这里。',
    clearHistory: '清空',
    previousVerse: '上一节',
    nextVerse: '下一节',
    previousChapter: '上一章',
    nextChapter: '下一章',
    pageTurnShortcutHint: '← / → 或滑动翻页',
    viewChapter: '完整章节',
    hideChapter: '收起章节',
    loadingChapter: '正在加载完整章节...',
    chapterLoadError: '无法加载完整章节内容。',
    chapterClickHint: '点击任意经文即可跳转或从此处继续朗读',
    listenChapter: '朗读整章',
    readingVerseLabel: '正在朗读第',
    aiStudyTitle: 'AI 经文摘要与研读',
    aiStudyDescription:
      '按需生成简明摘要、历史背景、文化层面和实际应用，不会自动消耗 Token。',
    analysisModeLabel: '讲解风格',
    analysisModeSimple: '通俗易懂',
    analysisModeSimpleDesc:
      '用日常大白话和简短句子讲解，人人都能轻松看懂，不使用晦涩的学术术语。',
    analysisModeDeep: '深入研经',
    analysisModeDeepDesc:
      '提供更详尽的历史、文化与神学背景分析，适合深入研读经文。',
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
    highlightLabel: '高亮墨色',
    highlightGold: '古金',
    highlightCrimson: '绯红',
    highlightOlive: '橄榄',
    highlightSapphire: '群青',
    clearHighlight: '清除高亮',
    marginNoteTitle: '页边笔记',
    addMarginNote: '写页边笔记',
    editMarginNote: '编辑笔记',
    marginNotePlaceholder: '在页边写下你的灵修感悟、祷告或研经随笔……',
    saveNote: '保存笔记',
    cancel: '取消',
    deleteNote: '删除笔记',
    notesTab: '笔记',
    emptyNotes: '你高亮标记的经文与页边笔记都会显示在这里。',
    filterAllNotes: '全部',
    exportNotes: '导出备份',
    importNotes: '导入',
    importSuccess: '笔记导入成功。',
    importError: '无法导入该文件，请选择有效的 ResuBiblia JSON 备份。',
    topicsTitle: '按主题或生活情境查找',
    topicsSubtitle: '无需记住章节，直接选择你此刻的心境或需要',
    topicsSearchPlaceholder: '此刻的心情或需要？如：焦虑、饶恕、恐惧、家庭……',
    topicsEmpty: '未找到匹配主题，可试试“平安、恐惧、盼望、智慧”等词。',
    topicsTabReference: '按经文',
    topicsTabTopic: '按主题',
    topicsInlineHeader: '相关主题经文',
    voiceSearchStart: '语音搜索',
    voiceSearchStop: '停止语音',
    voiceListening: '正在聆听……请说出经文或主题',
    voiceTranscribing: '正在识别语音……',
    voiceErrorPermission: '请在浏览器中允许麦克风权限以使用语音搜索。',
    voiceErrorNoSpeech: '未检测到语音，请点击麦克风重试。',
    voiceErrorSilentMic: '麦克风未输入任何音频信号，请检查是否静音或在浏览器/系统设置中切换麦克风。',
    voiceErrorSilentMicWithDevice:
      '当前麦克风（“{device}”）未输入音频信号，请检查是否静音或在浏览器/系统设置中切换麦克风。',
    voiceErrorGeneric: '无法启动语音识别，请稍后再试。',
    eraCardSpeaker: '说话者',
    eraCardAudience: '听众对象',
    eraCardEra: '时代背景',
    eraCardLocation: '发生地点',
    eraCardRelatedTitle: '相关经文连结',
    regenerateAnalysis: '刷新研读',
    installApp: '安装应用',
    installAppTitle: '将 ResuBiblia 安装到设备',
    offlineBanner: '离线模式 · 仍可阅读已缓存的经文、收藏、页边笔记与研读摘要。',
    readingPlansTitle: '带书签的读经计划',
    readingPlansSubtitle: '简短的引导读经路线，自动记住你上次读到的章节',
    planTodayLabel: '今日书签进度',
    planOpenToday: '打开今日阅读',
    planStart: '开始计划',
    planContinue: '继续阅读',
    planCompleted: '已完成',
    planReset: '重新开始',
    planDaysUnit: '天',
    planDayLabel: '第',
    planShowDays: '查看日程',
    planHideDays: '收起日程',
    planMarkDone: '标记今日已读',
    planMarkedDone: '今日已读',
    planNextDay: '下一天',
  },
};
