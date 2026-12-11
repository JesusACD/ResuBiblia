import { BibleLanguage, BibleVersion } from '../types/bible';

export const bibleVersionsByLanguage: Record<BibleLanguage, BibleVersion[]> = {
  es: [
    { id: 'spa_r09', name: 'Reina-Valera 1909', shortName: 'RVR1909' },
    { id: 'spa_onbv', name: 'Nueva Biblia Viva', shortName: 'NBV' },
    { id: 'spa_bes', name: 'Español Sencillo', shortName: 'BES' },
  ],
  en: [
    { id: 'BSB', name: 'Berean Standard Bible', shortName: 'BSB' },
    { id: 'ENGWEBP', name: 'World English Bible', shortName: 'WEB' },
    { id: 'eng_cpb', name: 'King James Version', shortName: 'KJV' },
  ],
  pt: [
    { id: 'por_blj', name: 'Bíblia Livre', shortName: 'BLIVRE' },
    { id: 'por_onbv', name: 'Nova Bíblia Viva', shortName: 'NBV' },
  ],
  ar: [
    { id: 'arb_vdv', name: 'فان دايك (Van Dyck)', shortName: 'VDV' },
    { id: 'ARBNAV', name: 'كتاب الحياة (Kitab al-Hayat)', shortName: 'NAV' },
  ],
  zh: [
    { id: 'cmn_cu1', name: '新标点和合本 (CUV)', shortName: 'CUV' },
    { id: 'cmn_cbs', name: '圣经当代译本 (CCB)', shortName: 'CCB' },
  ],
};

export function getDefaultBibleVersion(language: BibleLanguage): BibleVersion {
  return bibleVersionsByLanguage[language][0];
}

export function resolveBibleVersion(
  language: BibleLanguage,
  translationId?: string
): BibleVersion | null {
  const versions = bibleVersionsByLanguage[language];
  if (!translationId) {
    return versions[0];
  }
  return versions.find((v) => v.id === translationId) ?? null;
}
