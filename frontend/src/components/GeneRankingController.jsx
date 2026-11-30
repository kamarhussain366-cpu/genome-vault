import React, { useState, useEffect } from 'react';
import { Sliders, Sparkles, HelpCircle, RefreshCw, ChevronDown, ChevronUp, CheckCircle, Award } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';
import { getAIRecommendedWeights } from '../services/api';

export default function GeneRankingController({
  diseaseQuery = '',
  initialWeights,
  onWeightsChange,
  isAIMode = true,
  setIsAIMode,
  genes = []
}) {
  const { theme } = useTheme();
  const [weights, setWeights] = useState({
    w1: initialWeights?.w1_variant ?? 0.40,
    w2: initialWeights?.w2_review ?? 0.30,
    w3: initialWeights?.w3_target ?? 0.30,
  });
  const [aiRationale, setAiRationale] = useState(initialWeights?.rationale || 'Multivariate scoring based on clinical variants, review consensus, and multi-omic targets.');
  const [diseaseType, setDiseaseType] = useState(initialWeights?.disease_type || 'General Disease Profile');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  // Sync when initial weights change
  useEffect(() => {
    if (initialWeights) {
      const newW = {
        w1: initialWeights.w1_variant ?? 0.40,
        w2: initialWeights.w2_review ?? 0.30,
        w3: initialWeights.w3_target ?? 0.30,
      };
      setWeights(newW);
      if (initialWeights.rationale) setAiRationale(initialWeights.rationale);
      if (initialWeights.disease_type) setDiseaseType(initialWeights.disease_type);
      onWeightsChange && onWeightsChange(newW);
    }
  }, [initialWeights]);

  // Handle manual slider changes with continuous 3-way auto-normalization (w1 + w2 + w3 = 1.00)
  const handleSliderChange = (changedKey, rawVal) => {
    const val = parseFloat(rawVal);
    const clampedVal = Math.max(0.05, Math.min(0.90, val));
    const otherKeys = ['w1', 'w2', 'w3'].filter((k) => k !== changedKey);
    const remaining = 1.0 - clampedVal;
    const currentSumOther = weights[otherKeys[0]] + weights[otherKeys[1]];

    let newWeights = {};
    newWeights[changedKey] = clampedVal;

    if (currentSumOther > 0.001) {
      newWeights[otherKeys[0]] = Number(((weights[otherKeys[0]] / currentSumOther) * remaining).toFixed(3));
      newWeights[otherKeys[1]] = Number((remaining - newWeights[otherKeys[0]]).toFixed(3));
    } else {
      newWeights[otherKeys[0]] = Number((remaining / 2).toFixed(3));
      newWeights[otherKeys[1]] = Number((remaining / 2).toFixed(3));
    }

    setWeights(newWeights);
    setIsAIMode(false);
    onWeightsChange && onWeightsChange(newWeights);
  };

  const handleFetchAIWeights = async () => {
    if (!diseaseQuery) return;
    setIsLoadingAI(true);
    try {
      const resp = await getAIRecommendedWeights(diseaseQuery);
      if (resp && resp.recommended_weights) {
        const rw = resp.recommended_weights;
        const newW = {
          w1: rw.w1_variant,
          w2: rw.w2_review,
          w3: rw.w3_target,
        };
        setWeights(newW);
        setAiRationale(resp.rationale || rw.rationale);
        setDiseaseType(rw.disease_type || resp.disease_category);
        setIsAIMode(true);
        onWeightsChange && onWeightsChange(newW);
      }
    } catch (e) {
      console.error('Failed to fetch AI weights recommendation:', e);
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Theme styles
  const panelBg = {
    light: 'bg-white border-slate-200/90 shadow-xs',
    dark: 'bg-slate-900 border-slate-800 shadow-md',
    biolab: 'bg-slate-900/75 backdrop-blur-md border-teal-500/30 shadow-[0_0_20px_rgba(20,184,166,0.12)]',
  }[theme];

  const headerColor = {
    light: 'text-slate-900',
    dark: 'text-white',
    biolab: 'text-teal-50',
  }[theme];

  const subColor = {
    light: 'text-slate-500',
    dark: 'text-slate-400',
    biolab: 'text-teal-300/70',
  }[theme];

  const badgeBg = {
    light: 'bg-blue-50 border-blue-200 text-blue-700',
    dark: 'bg-blue-950/60 border-blue-800/60 text-blue-300',
    biolab: 'bg-teal-950/80 border-teal-500/40 text-teal-300',
  }[theme];

  const sliderTrackBg = {
    light: 'bg-slate-100',
    dark: 'bg-slate-800',
    biolab: 'bg-slate-950/70 border border-teal-500/20',
  }[theme];

  return (
    <div className={`border rounded-2xl p-5 mb-5 transition-all duration-200 ${panelBg}`}>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl border flex items-center justify-center ${
            theme === THEMES.BIOLAB ? 'bg-teal-950/80 border-teal-500/40 text-teal-400' : 'bg-blue-50 border-blue-100 text-blue-600 dark:bg-slate-800 dark:border-slate-700 dark:text-blue-400'
          }`}>
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm font-bold tracking-tight ${headerColor}`}>
                Gene Ranking Score S(g) Engine
              </h3>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                S(g) ∈ [0, 1]
              </span>
            </div>
            <p className={`text-xs ${subColor}`}>
              S(g) = w₁·V(g) + w₂·R(g) + w₃·T(g) (Auto-normalized &Sigma;w = 1.00)
            </p>
          </div>
        </div>

        {/* Mode Selector Toggle */}
        <div className="flex items-center gap-2">
          <div className={`inline-flex items-center p-1 rounded-xl border text-xs font-semibold ${
            theme === THEMES.LIGHT ? 'bg-slate-100/90 border-slate-200' : 'bg-slate-950/80 border-slate-800'
          }`}>
            <button
              onClick={handleFetchAIWeights}
              disabled={isLoadingAI}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
                isAIMode
                  ? theme === THEMES.BIOLAB
                    ? 'bg-teal-500 text-slate-950 shadow-xs font-bold'
                    : 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${isLoadingAI ? 'animate-spin' : ''}`} />
              <span>AI Auto-Weights</span>
            </button>
            <button
              onClick={() => setIsAIMode(false)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
                !isAIMode
                  ? theme === THEMES.BIOLAB
                    ? 'bg-teal-500 text-slate-950 shadow-xs font-bold'
                    : 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Manual Weights</span>
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-1.5 rounded-lg border text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors ${
              theme === THEMES.LIGHT ? 'border-slate-200 hover:bg-slate-100' : 'border-slate-800 hover:bg-slate-800'
            }`}
            title={isExpanded ? 'Collapse ranking panel' : 'Expand ranking panel'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {/* AI Rationale Badge */}
          {isAIMode && (
            <div className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${badgeBg}`}>
              <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500 dark:text-teal-400" />
              <div className="min-w-0">
                <span className="font-bold mr-1.5">Etiology: {diseaseType}</span>
                <span className="opacity-90">{aiRationale}</span>
              </div>
            </div>
          )}

          {/* 3 Interactive Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Slider 1: w1 Variant Signals */}
            <div className={`p-3 rounded-xl border ${sliderTrackBg}`}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold flex items-center gap-1 text-red-600 dark:text-red-400">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  w₁ Variant Signals V(g)
                </span>
                <span className="font-mono font-bold text-sm text-red-600 dark:text-red-400">
                  {(weights.w1 * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.90"
                step="0.01"
                value={weights.w1}
                onChange={(e) => handleSliderChange('w1', e.target.value)}
                className="w-full accent-red-500 cursor-pointer h-1.5 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>ClinVar Pathogenicity</span>
                <span>Impact Density</span>
              </div>
            </div>

            {/* Slider 2: w2 Review Quality */}
            <div className={`p-3 rounded-xl border ${sliderTrackBg}`}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  w₂ Review Quality R(g)
                </span>
                <span className="font-mono font-bold text-sm text-amber-600 dark:text-amber-400">
                  {(weights.w2 * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.90"
                step="0.01"
                value={weights.w2}
                onChange={(e) => handleSliderChange('w2', e.target.value)}
                className="w-full accent-amber-500 cursor-pointer h-1.5 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>ClinVar Star Rating</span>
                <span>Swiss-Prot Curation</span>
              </div>
            </div>

            {/* Slider 3: w3 Target Evidence */}
            <div className={`p-3 rounded-xl border ${sliderTrackBg}`}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold flex items-center gap-1 text-blue-600 dark:text-teal-400">
                  <span className="w-2 h-2 rounded-full bg-blue-500 dark:bg-teal-400"></span>
                  w₃ Target Evidence T(g)
                </span>
                <span className="font-mono font-bold text-sm text-blue-600 dark:text-teal-400">
                  {(weights.w3 * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.90"
                step="0.01"
                value={weights.w3}
                onChange={(e) => handleSliderChange('w3', e.target.value)}
                className="w-full accent-blue-500 dark:accent-teal-400 cursor-pointer h-1.5 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Open Targets Association</span>
                <span>PDB / AlphaFold 3D</span>
              </div>
            </div>
          </div>

          {/* Real-time Weight Ratio Bar */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap">Ratio:</span>
            <div className="h-2 flex-1 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
              <div style={{ width: `${weights.w1 * 100}%` }} className="bg-red-500 h-full transition-all duration-150" title={`w1 Variant Signals: ${(weights.w1 * 100).toFixed(0)}%`} />
              <div style={{ width: `${weights.w2 * 100}%` }} className="bg-amber-400 h-full transition-all duration-150" title={`w2 Review Quality: ${(weights.w2 * 100).toFixed(0)}%`} />
              <div style={{ width: `${weights.w3 * 100}%` }} className="bg-blue-500 dark:bg-teal-400 h-full transition-all duration-150" title={`w3 Target Evidence: ${(weights.w3 * 100).toFixed(0)}%`} />
            </div>
            <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              &Sigma;w = {(weights.w1 + weights.w2 + weights.w3).toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
