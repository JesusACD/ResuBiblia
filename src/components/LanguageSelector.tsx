import { Globe2, ChevronDown } from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { translations } from '../data/translations';

interface LanguageSelectorProps {
  value: BibleLanguage;
  onChange: (language: BibleLanguage) => void;
}

const languages: Record<BibleLanguage, { name: string; shortName: string }> = {
  es: { name: 'Español', shortName: 'ES' },
  en: { name: 'English', shortName: 'EN' },
  pt: { name: 'Português', shortName: 'PT' },
  ar: { name: 'العربية', shortName: 'AR' },
  zh: { name: '中文', shortName: 'ZH' },
};

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  const t = translations[value];

  return (
    <div className="relative inline-flex items-center">
      <Globe2
        className="pointer-events-none absolute start-3 h-4 w-4 text-gray-500 dark:text-gray-400"
        aria-hidden="true"
      />
      <select
        id="language"
        aria-label={t.language}
        value={value}
        onChange={(e) => onChange(e.target.value as BibleLanguage)}
        className="appearance-none bg-none cursor-pointer rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 ps-9 pe-8 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
      >
        {(Object.entries(languages) as Array<[BibleLanguage, { name: string; shortName: string }]>).map(
          ([code, { name }]) => (
            <option key={code} value={code}>
              {name}
            </option>
          )
        )}
      </select>
      <ChevronDown
        className="pointer-events-none absolute end-2.5 h-4 w-4 text-gray-500 dark:text-gray-400"
        aria-hidden="true"
      />
    </div>
  );
}
