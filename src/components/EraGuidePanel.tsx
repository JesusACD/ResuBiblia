import React from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Database,
  Download,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Lightbulb,
  Link2,
  Loader2,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Square,
  User,
  Users,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  AnalysisMode,
  BibleLanguage,
  BibleVerse,
  SceneArtStyle,
  SceneScope,
  VerseAnalysis,
  VerseSceneResult,
} from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { SCENE_ART_STYLES } from '../data/sceneStyles';
import { translations } from '../data/translations';
import { ApiError, fetchChapter } from '../services/bibleApi';
import {
  getCachedVerseAnalysis,
  getVerseAnalysis,
  loadAnalysisMode,
  saveAnalysisMode,
} from '../services/groqApi';
import {
  buildSceneCacheKey,
  fetchVerseScene,
  getCachedVerseScene,
  loadSceneScope,
  loadSceneStyle,
  saveSceneScope,
  saveSceneStyle,
  VisualizeApiError,
} from '../services/visualizeApi';
import { PASSAGE_FONT_CLASSES, ReadingFontSize } from '../utils/readingPreferences';
import { UseSpeechReaderResult } from '../hooks/useSpeechReader';
import { formatVerseRefRange } from '../utils/storage';

interface EraGuidePanelProps {
  verse: BibleVerse;
  language: BibleLanguage;
  fontSize: ReadingFontSize;
  speech: UseSpeechReaderResult;
  onOpenReference: (ref: {
    bookId: string;
    chapter: number;
    verse: number;
    endVerse?: number;
  }) => void;
}

type GuideTab = 'historical' | 'cultural' | 'practical';

function MiniAudioButton({
  sourceId,
  label,
  text,
  language,
  speech,
  t,
}: {
  sourceId: string;
  label: string;
  text: string;
  language: BibleLanguage;
  speech: UseSpeechReaderResult;
  t: (typeof translations)[BibleLanguage];
}) {
  if (!speech.isSupported) return null;

  const isActive = speech.status !== 'idle' && speech.activeSource === sourceId;
  const isLoading = speech.status === 'loading' && speech.activeSource === sourceId;

  const handleClick = () => {
    if (isLoading) {
      speech.stop();
      return;
    }
    if (isActive) {
      speech.togglePause();
      return;
    }
    speech.speak(`${label}. ${text}`, language, sourceId);
  };

  const title = isLoading
    ? t.loadingAudio
    : isActive
      ? speech.status === 'paused'
        ? t.resumeAudio
        : t.pauseAudio
      : `${t.listen}: ${label}`;

  return (
    <div className="inline-flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={handleClick}
        title={title}
        aria-label={title}
        className={`inline-flex items-center justify-center p-1.5 rounded border transition-colors ${
          isActive
            ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a]'
            : 'border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#7a5d34] dark:text-[#c7a978] hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/70 hover:text-[#8b2626] dark:hover:text-[#e7c985]'
        }`}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        ) : isActive ? (
          speech.status === 'paused' ? (
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          )
        ) : (
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>

      {isActive && !isLoading && (
        <button
          type="button"
          onClick={speech.stop}
          title={t.stopAudio}
          aria-label={t.stopAudio}
          className="inline-flex items-center justify-center p-1.5 rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#7a5d34] dark:text-[#c7a978] hover:text-[#8b2626] dark:hover:text-[#e07a6d] transition-colors"
        >
          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function EraGuidePanel({
  verse,
  language,
  fontSize,
  speech,
  onOpenReference,
}: EraGuidePanelProps) {
  // Visual scene state (on-demand; defaults to whole-chapter master plate)
  const [sceneScope, setSceneScope] = React.useState<SceneScope>(() => loadSceneScope());
  const [sceneStyle, setSceneStyle] = React.useState<SceneArtStyle>(() => loadSceneStyle());
  const [scene, setScene] = React.useState<VerseSceneResult | null>(null);
  const [sceneLoading, setSceneLoading] = React.useState(false);
  const [sceneError, setSceneError] = React.useState<string | null>(null);

  // AI study state (on-demand)
  const [analysisMode, setAnalysisMode] = React.useState<AnalysisMode>(() =>
    loadAnalysisMode()
  );
  const [analysis, setAnalysis] = React.useState<VerseAnalysis | null>(null);
  const [fromCache, setFromCache] = React.useState(false);
  const [analysisLoading, setAnalysisLoading] = React.useState(false);
  const [analysisError, setAnalysisError] = React.useState<string | null>(null);
  const [activeGuideTab, setActiveGuideTab] = React.useState<GuideTab>('historical');
  const [copiedAnalysis, setCopiedAnalysis] = React.useState(false);

  const sceneAbortRef = React.useRef<AbortController | null>(null);
  const analysisAbortRef = React.useRef<AbortController | null>(null);

  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const rangeLabel = formatVerseRefRange(verse.verse, verse.endVerse);
  const fontClasses = PASSAGE_FONT_CLASSES[fontSize];

  const isSpeakingAllAnalysis =
    speech.status !== 'idle' && speech.activeSource === 'analysis';
  const isLoadingAllAnalysisAudio =
    speech.status === 'loading' && speech.activeSource === 'analysis';

  const styleLabels: Record<SceneArtStyle, string> = {
    painting: t.sceneStylePainting,
    watercolor: t.sceneStyleWatercolor,
    cinematic: t.sceneStyleCinematic,
    engraving: t.sceneStyleEngraving,
  };

  const activeSceneKey = buildSceneCacheKey(
    verse.bookId,
    verse.chapter,
    verse.verse,
    language,
    sceneStyle,
    verse.endVerse,
    sceneScope
  );

  // Restore cached visual scene ONLY when the active scope/chapter/style key changes (0 quota spent).
  // In chapter scope, moving between verses of the same chapter keeps the master plate intact!
  React.useEffect(() => {
    sceneAbortRef.current?.abort();
    sceneAbortRef.current = null;
    setSceneLoading(false);
    setSceneError(null);

    const cached = getCachedVerseScene(
      verse.bookId,
      verse.chapter,
      verse.verse,
      language,
      sceneStyle,
      verse.endVerse,
      sceneScope
    );
    setScene(cached);

    return () => {
      sceneAbortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSceneKey]);

  // Restore cached AI analysis on verse/mode/language change (0 tokens spent)
  React.useEffect(() => {
    analysisAbortRef.current?.abort();
    analysisAbortRef.current = null;
    setAnalysisLoading(false);
    setAnalysisError(null);
    setCopiedAnalysis(false);

    const cached = getCachedVerseAnalysis(
      verse.bookId,
      verse.chapter,
      verse.verse,
      language,
      verse.endVerse,
      analysisMode
    );
    setAnalysis(cached);
    setFromCache(Boolean(cached));

    return () => {
      analysisAbortRef.current?.abort();
    };
  }, [verse.bookId, verse.chapter, verse.verse, verse.endVerse, language, analysisMode]);

  const handleSelectSceneScope = (nextScope: SceneScope) => {
    if (nextScope === sceneScope) return;
    setSceneScope(nextScope);
    saveSceneScope(nextScope);
  };

  const handleSelectSceneStyle = (nextStyle: SceneArtStyle) => {
    setSceneStyle(nextStyle);
    saveSceneStyle(nextStyle);
  };

  const handleSelectAnalysisMode = (nextMode: AnalysisMode) => {
    if (nextMode === analysisMode) return;
    setAnalysisMode(nextMode);
    saveAnalysisMode(nextMode);
  };

  const handleGenerateScene = async () => {
    sceneAbortRef.current?.abort();
    const controller = new AbortController();
    sceneAbortRef.current = controller;

    try {
      setSceneLoading(true);
      setSceneError(null);

      let sceneText = verse.text;
      if (sceneScope === 'chapter') {
        try {
          const chapterData = await fetchChapter(
            verse.bookId,
            verse.chapter,
            language,
            verse.translationId,
            controller.signal
          );
          const joinedChapter = chapterData.verses
            .map((entry) => `${entry.number} ${entry.text}`)
            .join(' ')
            .trim();
          if (joinedChapter) {
            sceneText = joinedChapter.slice(0, 4200);
          }
        } catch (chapterErr) {
          if (chapterErr instanceof DOMException && chapterErr.name === 'AbortError') {
            return;
          }
          // Gracefully fall back to current verse text if chapter lookup fails
        }
      }

      const result = await fetchVerseScene({
        bookId: verse.bookId,
        book: displayBookName,
        chapter: verse.chapter,
        verse: verse.verse,
        endVerse: verse.endVerse,
        text: sceneText,
        language,
        style: sceneStyle,
        scope: sceneScope,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setScene(result);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!controller.signal.aborted) {
        if (err instanceof VisualizeApiError && err.code === 'IMAGE_CONFIG_ERROR') {
          setSceneError(t.sceneConfigError);
        } else {
          setSceneError(t.sceneError);
        }
      }
    } finally {
      if (!controller.signal.aborted) {
        setSceneLoading(false);
      }
    }
  };

  const handleDownloadScene = () => {
    if (!scene) return;
    const rangeSlug =
      scene.scope === 'chapter'
        ? 'chapter'
        : verse.endVerse
          ? `${verse.verse}-${verse.endVerse}`
          : String(verse.verse);
    const ext = scene.imageDataUrl.includes('image/png') ? 'png' : 'jpg';
    const link = document.createElement('a');
    link.download = `resubiblia-scene-${verse.bookId.toLowerCase()}-${verse.chapter}-${rangeSlug}-${scene.style}.${ext}`;
    link.href = scene.imageDataUrl;
    link.click();
  };

  const handleGenerateAnalysis = async (forceRefresh = false) => {
    analysisAbortRef.current?.abort();
    const controller = new AbortController();
    analysisAbortRef.current = controller;

    try {
      setAnalysisLoading(true);
      setAnalysisError(null);
      const result = await getVerseAnalysis(
        verse.bookId,
        displayBookName,
        verse.chapter,
        verse.verse,
        verse.text,
        language,
        verse.endVerse,
        analysisMode,
        controller.signal,
        forceRefresh
      );
      if (!controller.signal.aborted) {
        setAnalysis(result);
        setFromCache(false);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error('Error fetching analysis:', err);
      if (!controller.signal.aborted) {
        if (err instanceof ApiError && err.code === 'CONFIG_ERROR') {
          setAnalysisError(t.errorConfig);
        } else {
          setAnalysisError(t.errorAnalysis);
        }
      }
    } finally {
      if (!controller.signal.aborted) {
        setAnalysisLoading(false);
      }
    }
  };

  const handleListenAllAnalysis = () => {
    if (!analysis) return;
    if (isLoadingAllAnalysisAudio) {
      speech.stop();
      return;
    }
    if (isSpeakingAllAnalysis) {
      speech.togglePause();
      return;
    }
    const spoken = [
      `${t.summary}. ${analysis.summary}`,
      `${t.historicalContext}. ${analysis.explanation.historical}`,
      `${t.culturalAspects}. ${analysis.explanation.cultural}`,
      `${t.practicalApplications}. ${analysis.explanation.practical}`,
    ].join(' ');
    speech.speak(spoken, language, 'analysis');
  };

  const handleCopyAnalysis = async () => {
    if (!analysis) return;
    const eraLines = analysis.eraCard
      ? [
          '',
          ...(analysis.eraCard.speaker ? [`${t.eraCardSpeaker}: ${analysis.eraCard.speaker}`] : []),
          ...(analysis.eraCard.audience ? [`${t.eraCardAudience}: ${analysis.eraCard.audience}`] : []),
          ...(analysis.eraCard.era ? [`${t.eraCardEra}: ${analysis.eraCard.era}`] : []),
          ...(analysis.eraCard.location ? [`${t.eraCardLocation}: ${analysis.eraCard.location}`] : []),
        ]
      : [];

    const formatted = [
      `${displayBookName} ${verse.chapter}:${rangeLabel} (${verse.translationName})`,
      `"${verse.text}"`,
      '',
      `${t.summary}:`,
      analysis.summary,
      ...eraLines,
      '',
      `${t.historicalContext}:`,
      analysis.explanation.historical,
      '',
      `${t.culturalAspects}:`,
      analysis.explanation.cultural,
      '',
      `${t.practicalApplications}:`,
      analysis.explanation.practical,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAnalysis(true);
      window.setTimeout(() => setCopiedAnalysis(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const guideTabConfig: Record<
    GuideTab,
    {
      shortLabel: string;
      fullLabel: string;
      icon: React.ReactNode;
      sourceId: string;
      text: string;
    }
  > = {
    historical: {
      shortLabel: t.tabHistoryShort,
      fullLabel: t.historicalContext,
      icon: <Landmark className="w-3.5 h-3.5 text-[#8b2626] dark:text-[#d4a853]" aria-hidden="true" />,
      sourceId: 'analysis-historical',
      text: analysis?.explanation.historical ?? '',
    },
    cultural: {
      shortLabel: t.tabCultureShort,
      fullLabel: t.culturalAspects,
      icon: <Globe2 className="w-3.5 h-3.5 text-[#8c6734] dark:text-[#c9a86a]" aria-hidden="true" />,
      sourceId: 'analysis-cultural',
      text: analysis?.explanation.cultural ?? '',
    },
    practical: {
      shortLabel: t.tabPracticalShort,
      fullLabel: t.practicalApplications,
      icon: <Lightbulb className="w-3.5 h-3.5 text-[#5b6f3c] dark:text-[#a8c27a]" aria-hidden="true" />,
      sourceId: 'analysis-practical',
      text: analysis?.explanation.practical ?? '',
    },
  };

  const currentTabItem = guideTabConfig[activeGuideTab];

  return (
    <aside className="codex-page-right min-w-0 rounded-b-md lg:rounded-b-none lg:rounded-e-md p-4 sm:p-7 lg:px-9 lg:py-7 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-s border-[#d6c29f]/70 dark:border-[#d4a853]/15">
      <div className="space-y-5">
        {/* Encabezado impreso de página derecha */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#d4bf99]/80 dark:border-[#d4a853]/20">
          <div className="min-w-0">
            <h2 className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#8b2626] dark:text-[#d4a853]">
              ✦ {t.eraGuideTitle}
            </h2>
            <p className="font-scripture italic text-sm text-[#7a6040] dark:text-[#a99272]">
              {t.eraGuideSubtitle}
            </p>
          </div>
          {scene && (
            <button
              type="button"
              onClick={handleDownloadScene}
              title={t.sceneDownload}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium border border-[#d4bf99] dark:border-[#d4a853]/30 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#6d5230] dark:text-[#d4a853] hover:border-[#8b2626]/60 transition-colors"
            >
              <Download className="w-3 h-3" aria-hidden="true" />
              <span>{t.sceneDownload}</span>
            </button>
          )}
        </div>

        {/* BLOQUE 1: Lámina Ilustrada montada en marco dorado */}
        <div className="space-y-2.5">
          {/* Selector discreto de alcance: Lámina del capítulo (por defecto) vs Este pasaje */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8c6734] dark:text-[#b59c78]">
              {sceneScope === 'chapter'
                ? `${t.sceneBadgeChapter} · ${displayBookName} ${verse.chapter}`
                : `${t.sceneBadgePassage} · ${displayBookName} ${verse.chapter}:${rangeLabel}`}
            </span>

            <div
              role="group"
              aria-label={t.sceneScopeLabel}
              className="inline-flex items-center rounded border border-[#d4bf99] dark:border-[#d4a853]/30 bg-[#f4ebd8]/80 dark:bg-[#17120d] p-0.5"
            >
              <button
                type="button"
                disabled={sceneLoading}
                onClick={() => handleSelectSceneScope('chapter')}
                aria-pressed={sceneScope === 'chapter'}
                className={`px-2.5 py-0.5 rounded-[3px] font-display text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                  sceneScope === 'chapter'
                    ? 'bg-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:text-[#19110a]'
                    : 'text-[#6b5234] dark:text-[#b59c78] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                }`}
              >
                {t.sceneScopeChapter}
              </button>
              <button
                type="button"
                disabled={sceneLoading}
                onClick={() => handleSelectSceneScope('passage')}
                aria-pressed={sceneScope === 'passage'}
                className={`px-2.5 py-0.5 rounded-[3px] font-display text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                  sceneScope === 'passage'
                    ? 'bg-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:text-[#19110a]'
                    : 'text-[#6b5234] dark:text-[#b59c78] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                }`}
              >
                {t.sceneScopePassage}
              </button>
            </div>
          </div>

          <div className="p-1.5 rounded-md border border-[#c7a978]/85 dark:border-[#d4a853]/35 bg-[#efe3cb]/60 dark:bg-[#15100c]/90 shadow-inner">
            <div className="rounded border border-[#c7a978]/50 dark:border-[#d4a853]/20 overflow-hidden">
              {sceneLoading ? (
                <div
                  className="w-full aspect-[16/10] bg-[#e9dbc0] dark:bg-[#221a13] animate-pulse flex flex-col items-center justify-center gap-2 p-4 text-center"
                  aria-live="polite"
                >
                  <Sparkles className="w-6 h-6 text-[#b88835] dark:text-[#d4a853] animate-pulse" aria-hidden="true" />
                  <span className="font-scripture italic text-sm text-[#5c4529] dark:text-[#d9c7a8]">
                    {t.sceneLoading}
                  </span>
                </div>
              ) : sceneError ? (
                <div
                  role="alert"
                  className="bg-[#fbf1ec] dark:bg-[#241612] p-4 space-y-2.5 text-center"
                >
                  <p className="font-scripture text-sm text-[#6e1c1c] dark:text-[#e6b3a5] leading-relaxed">
                    {sceneError}
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerateScene}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:text-[#19110a] transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    <span>{t.retry}</span>
                  </button>
                </div>
              ) : scene ? (
                <figure className="bg-[#f8f0df] dark:bg-[#19130e]">
                  <img
                    src={scene.imageDataUrl}
                    alt={scene.caption}
                    className="w-full aspect-[16/10] object-cover block"
                  />
                  <figcaption className="px-3.5 py-2.5 border-t border-[#d6c29f]/70 dark:border-[#d4a853]/20 space-y-0.5 text-center">
                    <p className="font-scripture italic text-sm sm:text-base text-[#362719] dark:text-[#e9dac0] leading-snug">
                      {scene.caption}
                    </p>
                    <p className="text-[10px] tracking-wide uppercase text-[#8a704d] dark:text-[#8c7556]">
                      {t.sceneDisclaimer}
                    </p>
                  </figcaption>
                </figure>
              ) : (
                <div className="bg-gradient-to-b from-[#f6ebd4] via-[#fbf5e8] to-[#efe2c6] dark:from-[#211912] dark:via-[#1a140f] dark:to-[#15100c] px-5 py-5 text-center space-y-2.5">
                  <p className="font-display text-[11px] uppercase tracking-[0.16em] text-[#8c6734] dark:text-[#d4a853]">
                    {t.scenePanelTitle}
                  </p>
                  <p className="font-scripture italic text-sm sm:text-base text-[#523d25] dark:text-[#cbb898] max-w-md mx-auto leading-relaxed">
                    {sceneScope === 'chapter' ? t.sceneChapterDescription : t.sceneDescription}
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerateScene}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] dark:hover:to-[#ad8030] border border-[#d4a853]/40 shadow-sm transition-all"
                  >
                    <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {sceneScope === 'chapter' ? t.sceneGenerateChapter : t.sceneGenerate}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Estilos artísticos */}
          <div
            role="group"
            aria-label={t.sceneStyleLabel}
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {SCENE_ART_STYLES.map((item) => {
              const selected = item.id === sceneStyle;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={sceneLoading}
                  onClick={() => handleSelectSceneStyle(item.id)}
                  aria-pressed={selected}
                  className={`px-2.5 py-0.5 rounded font-scripture text-xs border transition-colors ${
                    selected
                      ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a] font-semibold'
                      : 'bg-transparent border-[#d4bf99] dark:border-[#d4a853]/25 text-[#6b5234] dark:text-[#b59c78] hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/65'
                  }`}
                >
                  {styleLabels[item.id]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ornamento divisor entre lámina y crónica */}
        <div className="flex items-center gap-3 text-[#b88835]/70 dark:text-[#d4a853]/40">
          <div className="h-px flex-1 bg-current" />
          <span className="text-xs select-none" aria-hidden="true">✦</span>
          <div className="h-px flex-1 bg-current" />
        </div>

        {/* BLOQUE 2: Crónica y Guía en palabras sencillas (bajo demanda) */}
        <div className="space-y-4">
          {/* Selector de nivel de lectura + audio global */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label={t.analysisModeLabel}
              className="inline-flex flex-wrap items-center gap-x-3 gap-y-1"
            >
              <button
                type="button"
                onClick={() => handleSelectAnalysisMode('simple')}
                aria-pressed={analysisMode === 'simple'}
                className={`inline-flex items-center gap-1 pb-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
                  analysisMode === 'simple'
                    ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                    : 'border-transparent text-[#856b49] dark:text-[#967f60] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                }`}
              >
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.analysisModeSimple}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectAnalysisMode('deep')}
                aria-pressed={analysisMode === 'deep'}
                className={`inline-flex items-center gap-1 pb-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
                  analysisMode === 'deep'
                    ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                    : 'border-transparent text-[#856b49] dark:text-[#967f60] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.analysisModeDeep}</span>
              </button>
            </div>

            {analysis && (
              <div className="flex items-center gap-1.5">
                {speech.isSupported && (
                  <>
                    <button
                      type="button"
                      onClick={handleListenAllAnalysis}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                        isSpeakingAllAnalysis
                          ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a]'
                          : 'border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#5e4629] dark:text-[#d9c7a8] hover:border-[#8b2626]/60'
                      }`}
                    >
                      {isLoadingAllAnalysisAudio ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : isSpeakingAllAnalysis ? (
                        speech.status === 'paused' ? (
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        )
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isLoadingAllAnalysisAudio
                          ? t.loadingAudio
                          : isSpeakingAllAnalysis
                            ? speech.status === 'paused'
                              ? t.resumeAudio
                              : t.pauseAudio
                            : t.listenAnalysis}
                      </span>
                    </button>
                    {isSpeakingAllAnalysis && !isLoadingAllAnalysisAudio && (
                      <button
                        type="button"
                        onClick={speech.stop}
                        aria-label={t.stopAudio}
                        className="p-1.5 rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#6d5230] hover:text-[#8b2626] transition-colors"
                      >
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={handleCopyAnalysis}
                  title={copiedAnalysis ? t.copiedAnalysis : t.copyAnalysis}
                  aria-label={copiedAnalysis ? t.copiedAnalysis : t.copyAnalysis}
                  className="p-1.5 rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#6d5230] dark:text-[#c7a978] hover:border-[#8b2626]/60 transition-colors"
                >
                  {copiedAnalysis ? (
                    <Check className="w-3.5 h-3.5 text-[#4f773c] dark:text-[#9cc981]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleGenerateAnalysis(true)}
                  disabled={analysisLoading}
                  title={t.regenerateAnalysis}
                  aria-label={t.regenerateAnalysis}
                  className="p-1.5 rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#17120d] text-[#6d5230] dark:text-[#c7a978] hover:border-[#8b2626]/60 disabled:opacity-40 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Contenido de la guía */}
          {analysisLoading ? (
            <div className="space-y-3" aria-live="polite">
              <div className="flex items-center gap-2 font-scripture italic text-sm text-[#8b2626] dark:text-[#d4a853]">
                <Sparkles className="w-4 h-4 animate-pulse" aria-hidden="true" />
                <span>{t.loadingAnalysis}</span>
              </div>
              <div className="animate-pulse space-y-3">
                <div className="h-16 rounded bg-[#e8d9bd] dark:bg-[#261e17]" />
                <div className="h-28 rounded bg-[#e8d9bd] dark:bg-[#261e17]" />
              </div>
            </div>
          ) : analysisError ? (
            <div
              role="alert"
              className="rounded-lg bg-[#fbf1ec] dark:bg-[#281613] border border-[#a6362e]/40 p-4 text-center space-y-2.5"
            >
              <p className="font-scripture text-sm text-[#6e1c1c] dark:text-[#ebb3a7]">
                {analysisError}
              </p>
              <button
                type="button"
                onClick={() => void handleGenerateAnalysis(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:text-[#19110a] transition-colors"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>{t.retry}</span>
              </button>
            </div>
          ) : analysis ? (
            <div className="space-y-4">
              {/* Resumen en recuadro de nota dorada */}
              <div className="ps-4 pe-3 py-3 border-s-2 border-[#b88835] dark:border-[#d4a853] bg-[#f3e8d2]/65 dark:bg-[#241c15]/80 rounded-e-md">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.15em] text-[#8b2626] dark:text-[#d4a853]">
                      {t.summary} · {displayBookName} {verse.chapter}:{rangeLabel}
                    </h3>
                    {fromCache && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#695233] dark:text-[#a8906e]">
                        <Database className="w-2.5 h-2.5" aria-hidden="true" />
                        {t.cachedBadge}
                      </span>
                    )}
                  </div>
                  <MiniAudioButton
                    sourceId="analysis-summary"
                    label={t.summary}
                    text={analysis.summary}
                    language={language}
                    speech={speech}
                    t={t}
                  />
                </div>
                <p
                  className={`font-scripture text-[#291e14] dark:text-[#f2e6d0] leading-relaxed ${fontClasses.analysis}`}
                >
                  {analysis.summary}
                </p>
              </div>

              {/* Ficha de Personajes, Época y Lugar */}
              {analysis.eraCard &&
                (analysis.eraCard.speaker ||
                  analysis.eraCard.audience ||
                  analysis.eraCard.era ||
                  analysis.eraCard.location) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-md border border-[#d4bf99]/75 dark:border-[#d4a853]/20 bg-[#f6edd9]/60 dark:bg-[#17120d]/85 p-3">
                    {analysis.eraCard.speaker && (
                      <div className="flex items-start gap-2 min-w-0">
                        <User
                          className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8b2626] dark:text-[#d4a853]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8a704d] dark:text-[#9c8465]">
                            {t.eraCardSpeaker}
                          </span>
                          <span className="block font-scripture text-sm text-[#291e14] dark:text-[#efe3cf] leading-snug">
                            {analysis.eraCard.speaker}
                          </span>
                        </div>
                      </div>
                    )}

                    {analysis.eraCard.audience && (
                      <div className="flex items-start gap-2 min-w-0">
                        <Users
                          className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8b2626] dark:text-[#d4a853]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8a704d] dark:text-[#9c8465]">
                            {t.eraCardAudience}
                          </span>
                          <span className="block font-scripture text-sm text-[#291e14] dark:text-[#efe3cf] leading-snug">
                            {analysis.eraCard.audience}
                          </span>
                        </div>
                      </div>
                    )}

                    {analysis.eraCard.era && (
                      <div className="flex items-start gap-2 min-w-0">
                        <Clock
                          className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8b2626] dark:text-[#d4a853]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8a704d] dark:text-[#9c8465]">
                            {t.eraCardEra}
                          </span>
                          <span className="block font-scripture text-sm text-[#291e14] dark:text-[#efe3cf] leading-snug">
                            {analysis.eraCard.era}
                          </span>
                        </div>
                      </div>
                    )}

                    {analysis.eraCard.location && (
                      <div className="flex items-start gap-2 min-w-0">
                        <MapPin
                          className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8b2626] dark:text-[#d4a853]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8a704d] dark:text-[#9c8465]">
                            {t.eraCardLocation}
                          </span>
                          <span className="block font-scripture text-sm text-[#291e14] dark:text-[#efe3cf] leading-snug">
                            {analysis.eraCard.location}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              {/* Pestañas tipográficas de la crónica: Historia · Cultura · Para hoy */}
              <div className="space-y-3">
                <div
                  role="tablist"
                  aria-label={t.detailedExplanation}
                  className="grid grid-cols-3 border-b border-[#d4bf99]/80 dark:border-[#d4a853]/20"
                >
                  {(['historical', 'cultural', 'practical'] as GuideTab[]).map((tabKey) => {
                    const cfg = guideTabConfig[tabKey];
                    const selected = activeGuideTab === tabKey;
                    return (
                      <button
                        key={tabKey}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveGuideTab(tabKey)}
                        className={`min-w-0 inline-flex items-center justify-center gap-1.5 py-2 px-1 font-display text-[11px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.08em] border-b-2 -mb-px transition-colors ${
                          selected
                            ? 'border-[#8b2626] dark:border-[#d4a853] text-[#291e14] dark:text-[#f2e6d0]'
                            : 'border-transparent text-[#856b49] dark:text-[#967f60] hover:text-[#291e14] dark:hover:text-[#e7d6ba]'
                        }`}
                      >
                        {cfg.icon}
                        <span className="truncate">{cfg.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Texto de la sección activa */}
                <div role="tabpanel" className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#6d5230] dark:text-[#d4a853]">
                      {currentTabItem.fullLabel}
                    </h4>
                    <MiniAudioButton
                      sourceId={currentTabItem.sourceId}
                      label={currentTabItem.fullLabel}
                      text={currentTabItem.text}
                      language={language}
                      speech={speech}
                      t={t}
                    />
                  </div>
                  <p
                    className={`font-scripture text-[#332518] dark:text-[#e2d4bc] leading-relaxed ${fontClasses.analysis}`}
                  >
                    {currentTabItem.text}
                  </p>
                </div>
              </div>

              {/* Pasajes relacionados clicables para conectar historias dentro del códice */}
              {analysis.eraCard && analysis.eraCard.relatedPassages.length > 0 && (
                <div className="pt-3 border-t border-[#d4bf99]/70 dark:border-[#d4a853]/15 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8b2626] dark:text-[#d4a853]">
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.eraCardRelatedTitle}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {analysis.eraCard.relatedPassages.map((rel) => {
                      const relRefLabel = `${getBookName(rel.bookId, language)} ${rel.chapter}:${formatVerseRefRange(rel.verse, rel.endVerse)}`;
                      return (
                        <button
                          key={`${rel.bookId}-${rel.chapter}-${rel.verse}-${rel.endVerse ?? ''}`}
                          type="button"
                          onClick={() =>
                            onOpenReference({
                              bookId: rel.bookId,
                              chapter: rel.chapter,
                              verse: rel.verse,
                              endVerse: rel.endVerse,
                            })
                          }
                          className="group w-full text-start px-3 py-2.5 rounded-md border border-[#d4bf99]/80 dark:border-[#d4a853]/25 bg-[#f4ebd8]/65 dark:bg-[#17120d]/90 hover:border-[#8b2626]/65 dark:hover:border-[#d4a853]/70 transition-colors space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8b2626] dark:text-[#e7c985]">
                              {relRefLabel}
                            </span>
                            <ArrowRight
                              className="w-3.5 h-3.5 text-[#8c6734] dark:text-[#b5966a] group-hover:translate-x-0.5 rtl:rotate-180 transition-transform shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="font-scripture italic text-sm text-[#4a3723] dark:text-[#c9b79a] leading-snug">
                            {rel.reason}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Invitación serena bajo demanda (0 tokens) */
            <div className="rounded-md border border-[#d4bf99]/80 dark:border-[#d4a853]/25 bg-[#f4ebd8]/60 dark:bg-[#17120d]/70 p-5 text-center space-y-3">
              <p className="font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b2626] dark:text-[#d4a853]">
                ✦ {displayBookName} {verse.chapter}:{rangeLabel}
              </p>
              <p className="font-scripture italic text-base text-[#523d25] dark:text-[#cbb898] leading-relaxed">
                {analysisMode === 'simple'
                  ? t.analysisModeSimpleDesc
                  : t.analysisModeDeepDesc}
              </p>
              <button
                type="button"
                onClick={() => void handleGenerateAnalysis(false)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] dark:hover:to-[#ad8030] border border-[#d4a853]/40 shadow-sm transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.generateAnalysis}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Folio decorativo de página derecha */}
      <div className="pt-4 border-t border-[#d4bf99]/60 dark:border-[#d4a853]/15 flex items-center justify-center">
        <span className="font-display text-[10px] uppercase tracking-[0.22em] text-[#9b805c] dark:text-[#786349]">
          ✦ {displayBookName} {verse.chapter}:{rangeLabel} ✦
        </span>
      </div>
    </aside>
  );
}
