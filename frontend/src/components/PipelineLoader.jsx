import React, { useState, useEffect } from 'react';
import { Database, Dna, Box, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';

const PIPELINE_STEPS = [
  {
    label: 'Discovering Datasets',
    detail: 'Open Targets, NCBI GEO & ClinVar',
    icon: Database,
    duration: 2200,
  },
  {
    label: 'Mapping Genes, Variants & UniProt Proteins',
    detail: 'ClinVar pathogenicity & UniProtKB mapping',
    icon: Dna,
    duration: 2600,
  },
  {
    label: 'Fetching 3D Structures & Building Knowledge Graph',
    detail: 'RCSB PDB, AlphaFold DB & NetworkX graph',
    icon: Box,
    duration: 2400,
  },
  {
    label: 'Synthesizing Cited Evidence & SHA-256 Provenance',
    detail: 'AI summary, hash anchoring & source IDs',
    icon: ShieldCheck,
    duration: 2000,
  },
];

export default function PipelineLoader({ isLoading }) {
  const { theme } = useTheme();
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setActiveStep(0);
      return;
    }

    let stepIndex = 0;
    setActiveStep(0);

    const advance = () => {
      stepIndex += 1;
      if (stepIndex < PIPELINE_STEPS.length) {
        setActiveStep(stepIndex);
        timer = setTimeout(advance, PIPELINE_STEPS[stepIndex].duration);
      }
    };

    let timer = setTimeout(advance, PIPELINE_STEPS[0].duration);
    return () => clearTimeout(timer);
  }, [isLoading]);

  if (!isLoading) return null;

  // Theme styles
  const cardBg = {
    light: 'bg-white border-slate-200 shadow-sm',
    dark: 'bg-slate-900 border-slate-800 shadow-lg',
    biolab: 'bg-slate-900/70 backdrop-blur-md border-teal-500/30 shadow-[0_0_20px_rgba(20,184,166,0.1)]',
  }[theme];

  const stepActiveBg = {
    light: 'bg-blue-50 border-blue-200',
    dark: 'bg-blue-950/50 border-blue-700/50',
    biolab: 'bg-teal-950/60 border-teal-500/40',
  }[theme];

  const stepDoneBg = {
    light: 'bg-emerald-50 border-emerald-200',
    dark: 'bg-emerald-950/40 border-emerald-700/40',
    biolab: 'bg-emerald-950/40 border-emerald-500/30',
  }[theme];

  const stepPendingBg = {
    light: 'bg-slate-50 border-slate-200',
    dark: 'bg-slate-800/50 border-slate-700/50',
    biolab: 'bg-slate-800/30 border-slate-700/30',
  }[theme];

  const accentColor = theme === THEMES.BIOLAB ? 'text-teal-400' : 'text-blue-500';
  const doneColor = 'text-emerald-500';
  const pendingColor = theme === THEMES.LIGHT ? 'text-slate-300' : 'text-slate-600';

  const labelColor = {
    light: 'text-slate-900',
    dark: 'text-slate-100',
    biolab: 'text-teal-50',
  }[theme];

  const detailColor = {
    light: 'text-slate-500',
    dark: 'text-slate-400',
    biolab: 'text-teal-300/70',
  }[theme];

  return (
    <div className={`w-full max-w-2xl mx-auto rounded-2xl border p-6 md:p-8 transition-all duration-300 ${cardBg}`}>
      <div className="flex items-center gap-2 mb-6">
        <Loader2 className={`w-5 h-5 animate-spin ${accentColor}`} />
        <h3 className={`text-sm font-bold ${labelColor}`}>Analyzing Research Pipeline…</h3>
      </div>

      <div className="space-y-3">
        {PIPELINE_STEPS.map((step, i) => {
          const Icon = step.icon;
          const isDone = i < activeStep;
          const isActive = i === activeStep;

          const bg = isDone ? stepDoneBg : isActive ? stepActiveBg : stepPendingBg;
          const iconColor = isDone ? doneColor : isActive ? accentColor : pendingColor;

          return (
            <div
              key={i}
              className={`flex items-center gap-4 rounded-xl border p-3.5 transition-all duration-500 ${bg}`}
            >
              <div className="flex-shrink-0">
                {isDone ? (
                  <CheckCircle2 className={`w-5 h-5 ${doneColor}`} />
                ) : isActive ? (
                  <Loader2 className={`w-5 h-5 animate-spin ${accentColor}`} />
                ) : (
                  <Icon className={`w-5 h-5 ${pendingColor}`} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold transition-colors duration-300 ${isDone || isActive ? labelColor : pendingColor}`}>
                  {step.label}
                </p>
                <p className={`text-[11px] mt-0.5 ${isDone || isActive ? detailColor : pendingColor}`}>
                  {step.detail}
                </p>
              </div>
              {isDone && (
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-700/40 flex-shrink-0">
                  Done
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
