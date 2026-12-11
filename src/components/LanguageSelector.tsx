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
        className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-[#8c6734] dark:text-[#c7a978]"
        aria-hidden="true"
      />
      <select
        id="language"
        aria-label={t.language}
        value={value}
        onChange={(e) => onChange(e.target.value as BibleLanguage)}
        className="appearance-none bg-none cursor-pointer h-9 rounded-md border border-[#c7a978]/50 dark:border-[#d4a853]/30 bg-[#fbf5e8]/90 dark:bg-[#231912]/90 text-[#3c2a1a] dark:text-[#efe3cf] hover:border-[#b88835] dark:hover:border-[#d4a853]/70 ps-8 pe-7 py-1.5 leading-normal text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#b88835] transition-colors"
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
        className="pointer-events-none absolute end-2 h-3.5 w-3.5 text-[#8c6734] dark:text-[#c7a978]"
        aria-hidden="true"
      />
    </div>
  );
}
