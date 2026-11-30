import React, { useState, useEffect } from 'react';
import { Box, Layers, Download, CheckCircle2, Sparkles, ExternalLink, ShieldCheck } from 'lucide-react';

export default function ProteinViewer3D({ gene }) {
  const structures = gene?.structures || [];
  const [selectedStructure, setSelectedStructure] = useState(structures[0] || null);

  useEffect(() => {
    if (structures.length > 0) {
      setSelectedStructure(structures[0]);
    } else {
      setSelectedStructure(null);
    }
  }, [gene]);

  const experimentalList = structures.filter((s) => s.type === 'experimental_pdb');
  const predictedList = structures.filter((s) => s.type === 'predicted_alphafold');

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col h-full shadow-xs">
      {/* 1. Header with Structure Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              3D Conformation: {gene?.symbol || 'Target Protein'}
            </h2>
            <p className="text-xs text-slate-500">
              Experimental PDB &bull; Predicted AlphaFold DB (pLDDT confidence)
            </p>
          </div>
        </div>

        {/* Structure Selector Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {structures.map((s) => {
            const isSelected = selectedStructure?.structure_id === s.structure_id;
            const isAlphaFold = s.type === 'predicted_alphafold';
            return (
              <button
                key={s.structure_id}
                onClick={() => setSelectedStructure(s)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? isAlphaFold
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isAlphaFold ? 'AlphaFold: ' : 'PDB: '}
                {s.structure_id}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Viewer Canvas Surface */}
      <div className="relative flex-1 min-h-[310px] bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex flex-col items-center justify-center p-5 text-center">
        {selectedStructure ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            {/* 3D Molecular Simulation Orbit */}
            <div className={`relative w-44 h-44 rounded-full border-2 border-dashed flex items-center justify-center mb-4 shadow-xs ${
              selectedStructure.type === 'predicted_alphafold'
                ? 'border-amber-300 bg-gradient-to-tr from-amber-50 to-orange-50'
                : 'border-indigo-300 bg-gradient-to-tr from-indigo-50 to-purple-50'
            }`}>
              <Box className={`w-16 h-16 animate-bounce ${
                selectedStructure.type === 'predicted_alphafold' ? 'text-amber-600' : 'text-indigo-600'
              }`} />
            </div>

            {/* Structure Metadata */}
            <div className="max-w-md">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold mb-1">
                {selectedStructure.type === 'predicted_alphafold' ? (
                  <span className="text-amber-700 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>AlphaFold Model &bull; {selectedStructure.confidence_category || 'High Confidence'}</span>
                  </span>
                ) : (
                  <span className="text-indigo-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Experimental ({selectedStructure.experimental_method || 'X-Ray'})</span>
                  </span>
                )}
              </div>

              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                {selectedStructure.title}
              </h4>

              <div className="flex items-center justify-center gap-3 text-xs text-slate-600 mt-2 font-mono">
                <span>Resolution: <strong className="text-slate-800">{selectedStructure.resolution || 'N/A'}</strong></span>
                <span>&bull;</span>
                <span>UniProt: <strong className="text-slate-800">{selectedStructure.uniprot_id}</strong></span>
                {selectedStructure.plddt_score && (
                  <>
                    <span>&bull;</span>
                    <span>pLDDT: <strong className="text-amber-700">{selectedStructure.plddt_score}</strong></span>
                  </>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex items-center gap-2">
              <a
                href={selectedStructure.download_url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors shadow-2xs ${
                  selectedStructure.type === 'predicted_alphafold'
                    ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                    : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CIF Coordinate</span>
              </a>

              {selectedStructure.type === 'experimental_pdb' && (
                <a
                  href={`https://www.rcsb.org/structure/${selectedStructure.structure_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-slate-700 border border-slate-200 text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  <span>RCSB PDB</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-400">
            No structural coordinates loaded for this gene target.
          </div>
        )}
      </div>
    </div>
  );
}
