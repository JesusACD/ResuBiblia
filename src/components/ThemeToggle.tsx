import React from 'react';
import { Sun, Moon } from 'lucide-react';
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
      className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      aria-label={theme === 'light' ? t.enableDarkMode : t.enableLightMode}
    >
      {theme === 'light' ? (
        <Moon className="w-5 h-5" aria-hidden="true" />
      ) : (
        <Sun className="w-5 h-5" aria-hidden="true" />
      )}
    </button>
  );
}
