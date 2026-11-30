import React, { useState, useRef, useEffect } from 'react';
import { Download, FileJson, Printer, ChevronDown } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';

export default function ExportReport({ data, diseaseName }) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!data) return null;

  const handleJsonExport = () => {
    const bundle = {
      exported_at: new Date().toISOString(),
      disease: diseaseName,
      provenance: data.provenance || null,
      genes: data.genes || [],
      datasets: data.datasets || [],
      graph: data.graph || null,
      summary: data.summary || null,
      discovery: data.discovery || null,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genome-vault-report-${diseaseName.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  const handlePrint = () => {
    setOpen(false);
    window.print();
  };

  // Theme styles
  const btnBg = {
    light: 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs',
    dark: 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 shadow-xs',
    biolab: 'bg-teal-950/70 border-teal-500/40 text-teal-200 hover:bg-teal-900/80 backdrop-blur-sm shadow-xs',
  }[theme];

  const dropBg = {
    light: 'bg-white border-slate-200 shadow-lg',
    dark: 'bg-slate-900 border-slate-700 shadow-xl',
    biolab: 'bg-slate-900/95 border-teal-500/30 backdrop-blur-md shadow-xl shadow-teal-950/30',
  }[theme];

  const itemHover = {
    light: 'hover:bg-slate-50 text-slate-700',
    dark: 'hover:bg-slate-800 text-slate-200',
    biolab: 'hover:bg-teal-950/60 text-teal-200',
  }[theme];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${btnBg}`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export Report</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className={`absolute right-0 mt-2 w-52 rounded-xl border p-1.5 z-50 ${dropBg}`}>
          <button
            onClick={handleJsonExport}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${itemHover}`}
          >
            <FileJson className="w-4 h-4 text-blue-500" />
            <div className="text-left">
              <div className="font-semibold">Download JSON</div>
              <div className={`text-[10px] mt-0.5 ${theme === THEMES.LIGHT ? 'text-slate-400' : 'text-slate-500'}`}>
                Full report with provenance hash
              </div>
            </div>
          </button>
          <button
            onClick={handlePrint}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${itemHover}`}
          >
            <Printer className="w-4 h-4 text-emerald-500" />
            <div className="text-left">
              <div className="font-semibold">Print Report</div>
              <div className={`text-[10px] mt-0.5 ${theme === THEMES.LIGHT ? 'text-slate-400' : 'text-slate-500'}`}>
                Print-friendly view
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
