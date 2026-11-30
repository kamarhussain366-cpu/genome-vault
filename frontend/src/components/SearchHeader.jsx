import React, { useState, useEffect } from 'react';
import { Search, Sparkles, Dna, Activity } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const DEMO_CHIPS = [
  "Alzheimer's disease",
  "Breast cancer",
  "Type 2 diabetes",
  "Amyotrophic lateral sclerosis",
  "Cystic fibrosis",
];

export default function SearchHeader({ onSearch, isLoading, currentQuery = "", isHero = false }) {
  const { theme } = useTheme();
  const [term, setTerm] = useState(currentQuery || "Alzheimer's disease");

  // Keep input in sync if currentQuery changes externally (e.g. from history click)
  useEffect(() => {
    if (currentQuery) {
      setTerm(currentQuery);
    }
  }, [currentQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (term.trim()) {
      onSearch(term.trim());
    }
  };

  // ── Theme-based class strings ──

  const titleClass = {
    light: "text-2xl md:text-3xl font-bold text-slate-900 tracking-tight",
    dark: "text-2xl md:text-3xl font-bold text-white tracking-tight",
    biolab: "text-2xl md:text-3xl font-bold text-teal-50 tracking-tight",
  }[theme];

  const subtitleClass = {
    light: "text-sm text-slate-500 max-w-lg mx-auto mt-1.5 mb-6",
    dark: "text-sm text-slate-400 max-w-lg mx-auto mt-1.5 mb-6",
    biolab: "text-sm text-teal-300/80 max-w-lg mx-auto mt-1.5 mb-6",
  }[theme];

  const iconBoxClass = {
    light: "inline-flex items-center justify-center p-3 bg-blue-50 border border-blue-100 rounded-2xl mb-3 shadow-xs",
    dark: "inline-flex items-center justify-center p-3 bg-slate-800 border border-slate-700 rounded-2xl mb-3 shadow-xs",
    biolab: "inline-flex items-center justify-center p-3 bg-teal-950/80 border border-teal-500/40 rounded-2xl mb-3 shadow-xs",
  }[theme];

  const iconClass = {
    light: "w-8 h-8 text-blue-600",
    dark: "w-8 h-8 text-blue-400",
    biolab: "w-8 h-8 text-teal-400",
  }[theme];

  const cardClass = {
    light: "bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-md transition-shadow text-center",
    dark: "bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-lg hover:shadow-xl transition-shadow text-center",
    biolab: "bg-slate-900/70 backdrop-blur-md border border-teal-500/30 rounded-2xl p-6 md:p-8 shadow-[0_0_25px_rgba(20,184,166,0.12)] transition-shadow text-center",
  }[theme];

  const inputClass = {
    light: "w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all",
    dark: "w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all",
    biolab: "w-full bg-slate-950/80 border border-teal-500/40 rounded-xl pl-11 pr-4 py-3 text-sm text-teal-50 placeholder-teal-300/40 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-all",
  }[theme];

  const buttonClass = {
    light: "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-medium text-sm rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer flex-shrink-0",
    dark: "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white font-medium text-sm rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer flex-shrink-0",
    biolab: "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-300 text-slate-950 font-medium text-sm rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer flex-shrink-0",
  }[theme];

  const chipClass = {
    light: "px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 border border-slate-200/80 transition-all cursor-pointer font-medium",
    dark: "px-3 py-1.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer font-medium",
    biolab: "px-3 py-1.5 rounded-full bg-teal-950/60 text-teal-200 border border-teal-500/30 hover:bg-teal-900/70 transition-all cursor-pointer font-medium",
  }[theme];

  return (
    <div className={`w-full max-w-3xl mx-auto transition-all duration-300 ${isHero ? 'my-auto py-12' : 'mb-8'}`}>
      <div className={cardClass}>
        {/* Brand & Subtitle */}
        <div className={iconBoxClass}>
          <Dna className={iconClass} />
        </div>
        <h1 className={titleClass}>
          Genome Vault
        </h1>
        <p className={subtitleClass}>
          AI-Powered Biomedical Research &amp; Multi-Omic Web3 Provenance Platform
        </p>

        {/* Centered Search Bar */}
        <form onSubmit={handleSubmit} className="relative flex flex-col sm:flex-row items-center gap-2 max-w-xl mx-auto">
          <div className="relative w-full">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search disease, phenotype, or gene (e.g. Alzheimer's disease)..."
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className={buttonClass}
          >
            {isLoading ? (
              <Activity className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Sparkles className="w-4 h-4 text-blue-100" />
            )}
            <span>Search</span>
          </button>
        </form>

        {/* Clickable Quick Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 mt-5 pt-4 border-t border-slate-100">
          <span className="font-medium text-slate-400 mr-1">Quick Targets:</span>
          {DEMO_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setTerm(chip);
                onSearch(chip);
              }}
              className={chipClass}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
