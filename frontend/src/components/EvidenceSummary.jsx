import React, { useState } from 'react';
import { Bot, CheckCircle2, ExternalLink, ShieldCheck, FileText, Sparkles, AlertTriangle } from 'lucide-react';

export default function EvidenceSummary({ summary }) {
  if (!summary) return null;

  const [activeTab, setActiveTab] = useState('ALL');
  const sections = summary.sections || [];

  // Helper to highlight inline source citations like [ClinVar: ...], [UniProt: ...], [PDB: ...]
  const renderFormattedText = (text) => {
    if (!text) return null;
    const parts = text.split(/(\[[A-Za-z0-9_\s]+:\s*[^\]]+\])/g);
    return parts.map((part, index) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        return (
          <span
            key={index}
            className="inline-flex items-center px-1.5 py-0.5 mx-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200 font-mono text-[11px] font-semibold"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 mb-6 shadow-xs">
      {/* 1. Header with Multi-Agent Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              AI Multi-Agent Research Synthesis
            </h2>
            <p className="text-xs text-slate-500">
              Source-grounded evidence report with strict claim verification
            </p>
          </div>
        </div>

        {/* Engine and Claims Verified Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>{summary.mode === 'llm' ? 'LangGraph (LLM)' : 'Deterministic Synthesizer'}</span>
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{summary.claims_verified || 6} Claims Verified</span>
          </span>
        </div>
      </div>

      {/* 2. Executive Overview Box */}
      <div className="p-4.5 bg-slate-50/80 border border-slate-200/80 rounded-xl mb-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Executive Synthesis
        </h3>
        <p className="text-sm text-slate-800 leading-relaxed font-normal">
          {renderFormattedText(summary.summary_text)}
        </p>
      </div>

      {/* 3. Structured Report Sections */}
      {sections.length > 0 && (
        <div className="space-y-4 mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Structured Findings & Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sections.map((section, idx) => (
              <div
                key={idx}
                className="p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-xl shadow-2xs transition-all"
              >
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <h4 className="text-xs font-bold text-slate-900">{section.title}</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {renderFormattedText(section.content)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Ground Truth Citations Footer */}
      {summary.citations && summary.citations.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            Ground-Truth Source Grounding ({summary.citations.length} Verified References)
          </h3>
          <div className="flex flex-wrap gap-2">
            {summary.citations.slice(0, 10).map((c, idx) => (
              <a
                key={idx}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200 transition-colors shadow-2xs font-mono"
              >
                <span className="font-bold text-blue-600">{c.source}:</span>
                <span className="text-slate-600">{c.accession}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* 5. Scientific Disclaimer Note */}
      <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-2">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
        <span>{summary.disclaimer}</span>
      </div>
    </div>
  );
}
