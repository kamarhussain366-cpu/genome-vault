import React from 'react';
import { Sun, Moon, Dna } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`inline-flex items-center p-1 rounded-xl border transition-all duration-200 ${
      theme === THEMES.LIGHT
        ? 'bg-slate-100/90 border-slate-200'
        : theme === THEMES.DARK
        ? 'bg-slate-900 border-slate-800'
        : 'bg-slate-950/80 border-teal-500/30 backdrop-blur-md shadow-lg shadow-teal-950/30'
    }`}>
      {/* 1. Light Mode Segment */}
      <button
        onClick={() => setTheme(THEMES.LIGHT)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          theme === THEMES.LIGHT
            ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
        title="Switch to Crisp Scientific Light Mode"
      >
        <Sun className="w-3.5 h-3.5 text-amber-500" />
        <span>Light</span>
      </button>

      {/* 2. Dark Mode Segment */}
      <button
        onClick={() => setTheme(THEMES.DARK)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          theme === THEMES.DARK
            ? 'bg-slate-800 text-blue-400 shadow-xs border border-slate-700'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
        title="Switch to Scientific Dark Mode"
      >
        <Moon className="w-3.5 h-3.5 text-blue-400" />
        <span>Dark</span>
      </button>

      {/* 3. Bio-Lab 3D Segment */}
      <button
        onClick={() => setTheme(THEMES.BIOLAB)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          theme === THEMES.BIOLAB
            ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-xs'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
        title="Switch to Immersive Bio-Lab 3D Experience"
      >
        <Dna className="w-3.5 h-3.5 text-teal-400 animate-spin-slow" />
        <span>Bio-Lab 3D</span>
      </button>
    </div>
  );
}
