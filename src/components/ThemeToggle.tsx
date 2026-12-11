import React from 'react';
import { Sun, Flame } from 'lucide-react';
import { ThemeContext } from '../contexts/ThemeContext';
import { translations } from '../data/translations';
import { BibleLanguage } from '../types/bible';

interface ThemeToggleProps {
  language: BibleLanguage;
}

export function ThemeToggle({ language }: ThemeToggleProps) {
  const { theme, toggleTheme } = React.useContext(ThemeContext);
  const t = translations[language];

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === 'light' ? t.enableDarkMode : t.enableLightMode}
      className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#c7a978]/50 dark:border-[#d4a853]/30 bg-[#fbf5e8]/90 dark:bg-[#231912]/90 text-[#6e4c1e] dark:text-[#e7c985] hover:border-[#b88835] dark:hover:border-[#d4a853]/70 transition-colors focus:outline-none focus:ring-1 focus:ring-[#b88835]"
      aria-label={theme === 'light' ? t.enableDarkMode : t.enableLightMode}
    >
      {theme === 'light' ? (
        <Flame className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Sun className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
