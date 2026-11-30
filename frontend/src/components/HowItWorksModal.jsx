import React, { useState } from 'react';
import { HelpCircle, X, Database, Dna, Share2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';

const STAGES = [
  {
    icon: Database,
    title: 'Disease Discovery',
    desc: 'Queries Open Targets GraphQL, NCBI GEO & ClinVar to discover gene-disease associations, expression datasets, and clinical variants.',
    sources: ['Open Targets', 'NCBI GEO', 'NCBI ClinVar'],
  },
  {
    icon: Dna,
    title: 'Genomic & 3D Protein Analysis',
    desc: 'Maps disease genes to UniProt proteins, retrieves experimental & AlphaFold-predicted 3D structures from RCSB PDB.',
    sources: ['UniProtKB', 'RCSB PDB', 'AlphaFold DB'],
  },
  {
    icon: Share2,
    title: 'AI Knowledge Graph',
    desc: 'Builds a directed biomedical knowledge graph (Disease → Gene → Variant / Protein → Structure / Drug) using NetworkX and synthesizes a cited evidence summary.',
    sources: ['NetworkX', 'LangGraph'],
  },
  {
    icon: ShieldCheck,
    title: 'Tamper-Proof Provenance',
    desc: 'Computes a SHA-256 hash of the entire research bundle and anchors it on-chain (Polygon Amoy) so results are verifiable and reproducible.',
    sources: ['Polygon Amoy', 'SHA-256'],
  },
];

export default function HowItWorksModal() {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  // Theme styles
  const btnClass = {
    light: 'text-slate-500 hover:text-blue-600 hover:bg-slate-100',
    dark: 'text-slate-400 hover:text-blue-400 hover:bg-slate-800',
    biolab: 'text-teal-400/70 hover:text-teal-300 hover:bg-teal-950/60',
  }[theme];

  const overlayClass = 'fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4';

  const modalBg = {
    light: 'bg-white border-slate-200 shadow-2xl',
    dark: 'bg-slate-900 border-slate-800 shadow-2xl',
    biolab: 'bg-slate-900/95 backdrop-blur-md border-teal-500/30 shadow-2xl shadow-teal-950/30',
  }[theme];

  const headerColor = {
    light: 'text-slate-900',
    dark: 'text-white',
    biolab: 'text-teal-50',
  }[theme];

  const descColor = {
    light: 'text-slate-600',
    dark: 'text-slate-400',
    biolab: 'text-teal-300/80',
  }[theme];

  const cardBg = {
    light: 'bg-slate-50 border-slate-200',
    dark: 'bg-slate-800/60 border-slate-700/60',
    biolab: 'bg-teal-950/40 border-teal-500/20',
  }[theme];

  const tagBg = {
    light: 'bg-blue-50 text-blue-700 border-blue-200',
    dark: 'bg-blue-950/60 text-blue-300 border-blue-800/50',
    biolab: 'bg-teal-950/80 text-teal-300 border-teal-500/30',
  }[theme];

  const arrowColor = theme === THEMES.BIOLAB ? 'text-teal-500/50' : theme === THEMES.DARK ? 'text-slate-600' : 'text-slate-300';

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${btnClass}`}
        title="How Genome Vault Works"
      >
        <HelpCircle className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">How It Works</span>
      </button>

      {isOpen && (
        <div className={overlayClass} onClick={() => setIsOpen(false)}>
          <div
            className={`w-full max-w-2xl rounded-2xl border p-6 md:p-8 max-h-[85vh] overflow-y-auto transition-all ${modalBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className={`text-lg font-bold ${headerColor}`}>How Genome Vault Works</h2>
                <p className={`text-xs mt-1 ${descColor}`}>
                  4-stage automated research pipeline across 6 public biomedical databases
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${btnClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pipeline Stages */}
            <div className="space-y-3">
              {STAGES.map((stage, i) => {
                const Icon = stage.icon;
                return (
                  <React.Fragment key={i}>
                    <div className={`rounded-xl border p-4 transition-all ${cardBg}`}>
                      <div className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                          theme === THEMES.BIOLAB
                            ? 'bg-teal-500/20 text-teal-400'
                            : theme === THEMES.DARK
                            ? 'bg-blue-950/80 text-blue-400'
                            : 'bg-blue-50 text-blue-600'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              theme === THEMES.BIOLAB ? 'bg-teal-500/20 text-teal-400' : theme === THEMES.DARK ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-600'
                            }`}>
                              Stage {i + 1}
                            </span>
                            <h3 className={`text-sm font-bold ${headerColor}`}>{stage.title}</h3>
                          </div>
                          <p className={`text-xs mt-1.5 leading-relaxed ${descColor}`}>{stage.desc}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {stage.sources.map((s) => (
                              <span key={s} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tagBg}`}>
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    {i < STAGES.length - 1 && (
                      <div className="flex justify-center">
                        <ArrowRight className={`w-4 h-4 rotate-90 ${arrowColor}`} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Footer */}
            <div className={`mt-6 pt-4 border-t ${theme === THEMES.LIGHT ? 'border-slate-100' : 'border-slate-800/60'}`}>
              <p className={`text-[11px] text-center ${descColor}`}>
                All data sourced from public, peer-reviewed biomedical databases. No patient or clinical data is processed.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
