import React, { useState } from 'react';
import { Star, ExternalLink, Dna, Filter, Search, Award, TrendingUp } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';

export default function GeneVariantTable({
  genes = [],
  onSelectGene,
  selectedGene,
  activeWeights = { w1: 0.4, w2: 0.3, w3: 0.3 }
}) {
  const { theme } = useTheme();
  const [filterSig, setFilterSig] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const activeGene = selectedGene || (genes.length > 0 ? genes[0] : null);
  const variants = activeGene?.variants || [];

  const filteredVariants = variants.filter((v) => {
    // Classification filter
    const sig = (v.clinical_significance || '').toLowerCase();
    if (filterSig === 'PATHOGENIC' && !sig.includes('pathogenic')) return false;
    if (filterSig === 'VUS' && !sig.includes('uncertain') && !sig.includes('conflicting')) return false;
    if (filterSig === 'BENIGN' && !sig.includes('benign')) return false;

    // Text search filter
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      const name = (v.name || '').toLowerCase();
      const id = String(v.variation_id || v.variant_id || '').toLowerCase();
      const sigText = sig;
      if (!name.includes(q) && !id.includes(q) && !sigText.includes(q)) return false;
    }

    return true;
  });

  const renderStars = (rating) => (
    <div className="flex items-center text-amber-500 gap-0.5" title={`${rating} of 4 review stars`}>
      {[...Array(4)].map((_, i) => (
        <Star key={i} className={`w-3 h-3 ${i < rating ? 'fill-amber-400 text-amber-500' : theme === THEMES.LIGHT ? 'text-slate-200' : 'text-slate-600'}`} />
      ))}
    </div>
  );

  const getSigBadge = (sig) => {
    const s = (sig || '').toLowerCase();
    if (s.includes('pathogenic') && !s.includes('conflict')) {
      return theme === THEMES.LIGHT ? 'bg-red-50 text-red-700 border-red-200' : 'bg-red-950/50 text-red-300 border-red-800/50';
    }
    if (s.includes('benign')) {
      return theme === THEMES.LIGHT ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-emerald-950/50 text-emerald-300 border-emerald-800/50';
    }
    if (s.includes('uncertain')) {
      return theme === THEMES.LIGHT ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-amber-950/50 text-amber-300 border-amber-800/50';
    }
    if (s.includes('conflict')) {
      return theme === THEMES.LIGHT ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-purple-950/50 text-purple-300 border-purple-800/50';
    }
    return theme === THEMES.LIGHT ? 'bg-slate-100 text-slate-700 border-slate-200' : 'bg-slate-800 text-slate-300 border-slate-700';
  };

  // ── Theme styles ──
  const cardBg = {
    light: 'bg-white border-slate-200 shadow-xs',
    dark: 'bg-slate-900 border-slate-800 shadow-lg',
    biolab: 'bg-slate-900/70 backdrop-blur-md border-teal-500/30 shadow-[0_0_20px_rgba(20,184,166,0.08)]',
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

  const iconBoxBg = {
    light: 'bg-blue-50 border-blue-100 text-blue-600',
    dark: 'bg-slate-800 border-slate-700 text-blue-400',
    biolab: 'bg-teal-950/80 border-teal-500/40 text-teal-400',
  }[theme];

  const geneActive = {
    light: 'bg-blue-600 text-white border-blue-600 shadow-sm ring-2 ring-blue-400/30',
    dark: 'bg-blue-600 text-white border-blue-600 shadow-sm ring-2 ring-blue-400/30',
    biolab: 'bg-teal-500 text-slate-950 border-teal-500 shadow-sm ring-2 ring-teal-400/40 font-bold',
  }[theme];

  const geneInactive = {
    light: 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
    dark: 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700',
    biolab: 'bg-slate-800/60 text-teal-200 border-teal-500/20 hover:bg-slate-700/60',
  }[theme];

  const proteinBannerBg = {
    light: 'bg-slate-50/70 border-slate-200/80',
    dark: 'bg-slate-800/50 border-slate-700/50',
    biolab: 'bg-teal-950/40 border-teal-500/20',
  }[theme];

  const filterActive = {
    light: 'bg-slate-900 text-white shadow-2xs',
    dark: 'bg-blue-600 text-white shadow-xs',
    biolab: 'bg-teal-500 text-slate-950 shadow-xs',
  }[theme];

  const filterInactive = {
    light: 'bg-slate-100 text-slate-600 hover:bg-slate-200',
    dark: 'bg-slate-800 text-slate-400 hover:bg-slate-700',
    biolab: 'bg-slate-800/60 text-teal-300/70 hover:bg-slate-700/60',
  }[theme];

  const searchInputBg = {
    light: 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500',
    dark: 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-blue-500',
    biolab: 'bg-slate-950/60 border-teal-500/30 text-teal-50 placeholder-teal-300/40 focus:border-teal-400',
  }[theme];

  const tableBorder = theme === THEMES.LIGHT ? 'border-slate-200' : theme === THEMES.DARK ? 'border-slate-700/50' : 'border-teal-500/20';
  const theadBg = {
    light: 'bg-slate-50 border-slate-200 text-slate-600',
    dark: 'bg-slate-800/80 border-slate-700 text-slate-400',
    biolab: 'bg-slate-800/50 border-teal-500/20 text-teal-300/70',
  }[theme];
  const tbodyBg = {
    light: 'bg-white divide-slate-100',
    dark: 'bg-slate-900/50 divide-slate-800/50',
    biolab: 'bg-slate-900/30 divide-teal-500/10',
  }[theme];
  const rowHover = {
    light: 'hover:bg-slate-50/80',
    dark: 'hover:bg-slate-800/60',
    biolab: 'hover:bg-teal-950/30',
  }[theme];

  const FILTER_PILLS = [
    { key: 'ALL', label: 'All' },
    { key: 'PATHOGENIC', label: 'Pathogenic' },
    { key: 'VUS', label: 'Uncertain / Conflicting' },
    { key: 'BENIGN', label: 'Benign' },
  ];

  return (
    <div className={`border rounded-2xl p-6 md:p-7 transition-all duration-200 ${cardBg}`}>
      {/* 1. Header with Ranked Gene Selector Cards */}
      <div className={`pb-5 border-b ${theme === THEMES.LIGHT ? 'border-slate-100' : 'border-slate-800/60'} mb-5`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 border rounded-xl ${iconBoxBg}`}>
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`text-lg font-bold tracking-tight ${headerColor}`}>
                  ClinVar Genetic Variants &amp; Pathogenicity
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50">
                  Ranked by S(g)
                </span>
              </div>
              <p className={`text-xs ${subColor}`}>
                Candidate gene targets ordered by Multi-Criteria Composite Score S(g) ∈ [0, 1]
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Re-Ranked Gene Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {genes.map((gene, idx) => {
            const isSelected = activeGene?.symbol === gene.symbol;
            const bd = gene.score_breakdown || {
              variant_signal: 0.5,
              review_quality: 0.5,
              target_evidence: 0.5,
              ranking_score: gene.ranking_score || 0.5
            };
            const sScore = gene.ranking_score !== undefined ? gene.ranking_score : bd.ranking_score;

            return (
              <div
                key={gene.symbol}
                onClick={() => onSelectGene && onSelectGene(gene)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                  isSelected ? geneActive : geneInactive
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold opacity-70">#{idx + 1}</span>
                    <span className="font-bold text-sm tracking-tight">{gene.symbol}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 opacity-80" />
                    <span className="font-mono font-bold text-xs">
                      S(g) = {sScore.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Sub-Score Breakdown Bar */}
                <div className="space-y-1 mt-2 pt-2 border-t border-black/5 dark:border-white/10 text-[10px]">
                  <div className="flex justify-between items-center opacity-85">
                    <span>V(g) Variant Signals:</span>
                    <span className="font-mono font-semibold">{(bd.variant_signal * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between items-center opacity-85">
                    <span>R(g) Review Quality:</span>
                    <span className="font-mono font-semibold">{(bd.review_quality * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between items-center opacity-85">
                    <span>T(g) Target Evidence:</span>
                    <span className="font-mono font-semibold">{(bd.target_evidence * 100).toFixed(0)}%</span>
                  </div>

                  {/* Micro Progress Bar */}
                  <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-black/10 dark:bg-white/10 mt-1">
                    <div style={{ width: `${(bd.variant_signal * 100) / 3}%` }} className="bg-red-500 h-full" title={`V: ${(bd.variant_signal * 100).toFixed(0)}%`} />
                    <div style={{ width: `${(bd.review_quality * 100) / 3}%` }} className="bg-amber-400 h-full" title={`R: ${(bd.review_quality * 100).toFixed(0)}%`} />
                    <div style={{ width: `${(bd.target_evidence * 100) / 3}%` }} className="bg-blue-500 dark:bg-teal-400 h-full" title={`T: ${(bd.target_evidence * 100).toFixed(0)}%`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Gene Protein Overview Banner */}
      {activeGene?.protein && (
        <div className={`border rounded-xl p-4 mb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs ${proteinBannerBg}`}>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-bold text-sm ${headerColor}`}>{activeGene.protein.protein_name}</span>
              <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border ${
                theme === THEMES.LIGHT ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-blue-950/60 text-blue-300 border-blue-800/50'
              }`}>
                UniProt: {activeGene.protein.accession}
              </span>
              {activeGene.protein.sequence_length && (
                <span className={subColor + ' font-mono'}>{activeGene.protein.sequence_length} aa</span>
              )}
            </div>
            {activeGene.protein.function_summary && (
              <p className={`${subColor} mt-1 line-clamp-2 leading-relaxed`}>{activeGene.protein.function_summary}</p>
            )}
          </div>
          <a
            href={activeGene.protein.uniprot_url}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium transition-colors shadow-2xs flex-shrink-0 ${
              theme === THEMES.LIGHT
                ? 'bg-white border-slate-200 hover:bg-blue-50 hover:text-blue-600 text-slate-700'
                : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <span>UniProtKB</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* 3. Quick Filter Pills + Search Box */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Filter className={`w-3.5 h-3.5 mr-0.5 ${subColor}`} />
          {FILTER_PILLS.map((pill) => (
            <button
              key={pill.key}
              onClick={() => setFilterSig(pill.key)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                filterSig === pill.key ? filterActive : filterInactive
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${subColor}`} />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search HGVS or variant…"
              className={`pl-8 pr-3 py-1.5 rounded-lg border text-[11px] w-48 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all ${searchInputBg}`}
            />
          </div>
          <span className={`text-[11px] font-medium whitespace-nowrap ${subColor}`}>
            {filteredVariants.length} / {variants.length} variants
          </span>
        </div>
      </div>

      {/* 4. Table */}
      <div className={`border rounded-xl overflow-hidden shadow-2xs ${tableBorder}`}>
        <table className="w-full text-left border-collapse text-xs">
          <thead className={`border-b font-semibold uppercase text-[10px] tracking-wider ${theadBg}`}>
            <tr>
              <th className="py-2.5 px-4">Variation ID / Type</th>
              <th className="py-2.5 px-4">Variant Name / HGVS</th>
              <th className="py-2.5 px-4">Clinical Significance</th>
              <th className="py-2.5 px-4">Review Stars</th>
              <th className="py-2.5 px-4 text-right">ClinVar Link</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${tbodyBg}`}>
            {filteredVariants.length === 0 ? (
              <tr>
                <td colSpan="5" className={`py-8 text-center ${subColor}`}>
                  No variants matching filter criteria.
                </td>
              </tr>
            ) : (
              filteredVariants.map((v) => (
                <tr key={v.variation_id || v.variant_id} className={`transition-colors ${rowHover}`}>
                  <td className="py-3 px-4">
                    <div className={`font-mono font-bold text-[11px] ${theme === THEMES.BIOLAB ? 'text-teal-400' : 'text-blue-600 dark:text-blue-400'}`}>
                      {v.variation_id || v.variant_id}
                    </div>
                    <div className={`text-[10px] mt-0.5 ${subColor}`}>{v.variant_type || 'Single Nucleotide'}</div>
                  </td>
                  <td className="py-3 px-4 max-w-sm">
                    <div className={`font-semibold truncate ${headerColor}`} title={v.name}>{v.name}</div>
                    {v.phenotype && (
                      <div className={`text-[11px] truncate mt-0.5 ${subColor}`} title={v.phenotype}>{v.phenotype}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${getSigBadge(v.clinical_significance)}`}>
                      {v.clinical_significance}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {renderStars(v.star_rating)}
                    <span className={`text-[10px] block mt-0.5 capitalize ${subColor}`}>{v.review_status}</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <a
                      href={v.clinvar_url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors ${
                        theme === THEMES.LIGHT
                          ? 'bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>NCBI</span>
                      <ExternalLink className={`w-3 h-3 ${subColor}`} />
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
