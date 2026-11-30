import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Trash2, ArrowRight, Dna, Menu, X } from 'lucide-react';

import SearchHeader from '../components/SearchHeader';
import DatasetPanel from '../components/DatasetPanel';
import GeneVariantTable from '../components/GeneVariantTable';
import ProteinViewer3D from '../components/ProteinViewer3D';
import KnowledgeGraph from '../components/KnowledgeGraph';
import EvidenceSummary from '../components/EvidenceSummary';
import ProvenanceBadge from '../components/ProvenanceBadge';
import ThemeSwitcher from '../components/ThemeSwitcher';
import BioLabBackground from '../components/BioLabBackground';
import PipelineLoader from '../components/PipelineLoader';
import ExportReport from '../components/ExportReport';
import HowItWorksModal from '../components/HowItWorksModal';
import GeneRankingController from '../components/GeneRankingController';
import { useTheme, THEMES } from '../context/ThemeContext';

import { searchDiseaseResearch } from '../services/api';

const HISTORY_STORAGE_KEY = 'genome_vault_research_history';

export default function Dashboard() {
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [currentTerm, setCurrentTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGene, setSelectedGene] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [rankingWeights, setRankingWeights] = useState({ w1: 0.40, w2: 0.30, w3: 0.30 });
  const [isAIMode, setIsAIMode] = useState(true);
  const [sortedGenes, setSortedGenes] = useState([]);

  // Recalculate gene ranking scores S(g) in real-time whenever weights or data change
  useEffect(() => {
    if (data?.genes && data.genes.length > 0) {
      const w1 = rankingWeights.w1;
      const w2 = rankingWeights.w2;
      const w3 = rankingWeights.w3;

      const updated = data.genes.map((gene) => {
        const bd = gene.score_breakdown || {
          variant_signal: 0.5,
          review_quality: 0.5,
          target_evidence: 0.5,
        };
        const computedS = Number((w1 * bd.variant_signal + w2 * bd.review_quality + w3 * bd.target_evidence).toFixed(3));
        return {
          ...gene,
          ranking_score: computedS,
          score_breakdown: {
            ...bd,
            ranking_score: computedS
          }
        };
      });

      // Sort descending by S(g)
      updated.sort((a, b) => (b.ranking_score || 0) - (a.ranking_score || 0));
      setSortedGenes(updated);

      // Keep active selection valid
      if (!selectedGene || !updated.some(g => g.symbol === selectedGene.symbol)) {
        setSelectedGene(updated[0]);
      }
    } else {
      setSortedGenes([]);
    }
  }, [data, rankingWeights]);

  // Load search history from localStorage on initial render
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load history from localStorage', e);
    }
  }, []);

  const saveToHistory = (searchTerm, resultData) => {
    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      query: searchTerm,
      disease: resultData?.disease || searchTerm,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
      geneCount: resultData?.genes?.length || 0,
      datasetCount: resultData?.datasets?.length || 0
    };

    setHistory((prev) => {
      const filtered = prev.filter((item) => item.query.toLowerCase() !== searchTerm.toLowerCase());
      const updated = [newEntry, ...filtered].slice(0, 20);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to write history to localStorage', e);
      }
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear history in localStorage', e);
    }
  };

  const handleSearch = async (term) => {
    if (!term || !term.trim()) return;
    const cleanTerm = term.trim();
    setCurrentTerm(cleanTerm);
    setIsLoading(true);
    setError(null);
    setIsMobileSidebarOpen(false);

    try {
      const result = await searchDiseaseResearch(cleanTerm);
      setData(result);
      if (result.ranking_weights) {
        setRankingWeights({
          w1: result.ranking_weights.w1_variant ?? 0.40,
          w2: result.ranking_weights.w2_review ?? 0.30,
          w3: result.ranking_weights.w3_target ?? 0.30,
        });
      }
      if (result.genes && result.genes.length > 0) {
        setSelectedGene(result.genes[0]);
      }
      saveToHistory(cleanTerm, result);
    } catch (err) {
      console.error('Failed to query research data:', err);
      setError('Could not connect to Genome Vault backend. Check that FastAPI is running on port 8000.');
    } finally {
      setIsLoading(false);
    }
  };

  // Theme-dependent styling helpers
  const getContainerBg = () => {
    if (theme === THEMES.LIGHT) return 'bg-slate-50 text-slate-900';
    if (theme === THEMES.DARK) return 'bg-slate-950 text-slate-100';
    return 'bg-[#020617] text-slate-100'; // Bio-lab 3D
  };

  const getSidebarBg = () => {
    if (theme === THEMES.LIGHT) return 'bg-white border-slate-200';
    if (theme === THEMES.DARK) return 'bg-slate-900 border-slate-800';
    return 'bg-slate-950/85 backdrop-blur-md border-teal-500/25 shadow-xl shadow-teal-950/20';
  };

  const getHeaderBg = () => {
    if (theme === THEMES.LIGHT) return 'bg-white border-slate-200';
    if (theme === THEMES.DARK) return 'bg-slate-900 border-slate-800';
    return 'bg-slate-950/80 backdrop-blur-md border-teal-500/30 shadow-lg shadow-teal-950/30';
  };

  const getDisclaimerBg = () => {
    if (theme === THEMES.LIGHT) return 'bg-amber-50/90 border-amber-200 text-amber-900';
    if (theme === THEMES.DARK) return 'bg-amber-950/40 border-amber-800/60 text-amber-200';
    return 'bg-amber-950/50 backdrop-blur-md border-amber-500/40 text-amber-200 shadow-md';
  };

  return (
    <div className={`w-full min-h-screen ${getContainerBg()} flex relative overflow-x-hidden transition-colors duration-200`}>
      {/* 3D Animated Background (active only when theme === 'biolab') */}
      <BioLabBackground />

      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Pinned Flush Left-Side Research History Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 ${getSidebarBg()} border-r z-50 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className={`px-5 py-4 border-b ${theme === THEMES.LIGHT ? 'border-slate-100' : 'border-slate-800/80'} flex items-center justify-between flex-shrink-0`}>
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg text-white shadow-xs ${theme === THEMES.BIOLAB ? 'bg-teal-500 shadow-teal-500/30' : 'bg-blue-600 shadow-blue-500/20'}`}>
              <Dna className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight leading-none">Genome Vault</h1>
              <span className={`text-[10px] font-medium ${theme === THEMES.BIOLAB ? 'text-teal-400' : 'text-blue-500 dark:text-blue-400'}`}>
                Polygon Amoy
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar Section Title & Clear Action */}
        <div className={`px-5 py-3 border-b ${theme === THEMES.LIGHT ? 'border-slate-100 bg-slate-50/50' : 'border-slate-800/80 bg-slate-900/50'} flex items-center justify-between flex-shrink-0`}>
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Clock className={`w-3.5 h-3.5 ${theme === THEMES.BIOLAB ? 'text-teal-400' : 'text-blue-500 dark:text-blue-400'}`} />
            <span>Research History</span>
          </div>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
              title="Clear all search history"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Scrollable History List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {history.length === 0 ? (
            <div className="text-center py-16 px-3 text-slate-400 text-xs">
              <Clock className="w-7 h-7 mx-auto mb-2 text-slate-400/60 stroke-[1.5]" />
              <p className="font-medium">No recent searches</p>
              <p className="text-[11px] mt-1 text-slate-400/80">Search for diseases or targets to record your research trail.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSearch(item.query)}
                className={`p-3 rounded-xl border transition-all cursor-pointer text-left group ${
                  currentTerm.toLowerCase() === item.query.toLowerCase()
                    ? theme === THEMES.LIGHT
                      ? 'bg-blue-50 border-blue-200 shadow-2xs'
                      : theme === THEMES.DARK
                      ? 'bg-slate-800 border-blue-500/50 shadow-xs'
                      : 'bg-teal-950/60 border-teal-500/50 shadow-md shadow-teal-950/40 text-teal-200'
                    : theme === THEMES.LIGHT
                    ? 'bg-slate-50/60 border-slate-200/70 hover:bg-slate-100/70 hover:border-slate-300'
                    : theme === THEMES.DARK
                    ? 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/80 hover:border-slate-700'
                    : 'bg-slate-900/50 border-teal-500/20 hover:bg-slate-800/60 hover:border-teal-500/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-semibold group-hover:text-blue-500 dark:group-hover:text-teal-400 transition-colors line-clamp-1">
                    {item.disease || item.query}
                  </h3>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 dark:group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                  <span>{item.geneCount} genes &bull; {item.datasetCount} ds</span>
                  <span className="text-[10px] font-mono">{item.timestamp}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar Footer Indicator */}
        <div className={`p-3 border-t ${theme === THEMES.LIGHT ? 'border-slate-100 bg-slate-50/40' : 'border-slate-800/80 bg-slate-900/40'} text-[11px] text-slate-400 flex items-center justify-between flex-shrink-0`}>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${theme === THEMES.BIOLAB ? 'bg-teal-400 shadow-teal-400/50' : 'bg-emerald-500'} animate-pulse`}></span>
            <span className="text-[10px] font-medium">Public Multi-Omics</span>
          </div>
          <span className="text-[10px] font-mono">v1.0.0</span>
        </div>
      </aside>

      {/* Main Research Workspace (Offset by ml-64 on desktop) */}
      <div className="flex-1 min-h-screen flex flex-col w-full lg:ml-64 relative z-10">
        {/* Top Header with Mobile Drawer Toggle & 3-Mode Theme Switcher */}
        <header className={`${getHeaderBg()} border-b sticky top-0 z-30 px-4 md:px-8 py-3.5 shadow-2xs flex items-center justify-between transition-colors duration-200`}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
              title="Open Research History"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Biomedical Workspace</span>
              <span className={`hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                theme === THEMES.LIGHT
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : theme === THEMES.DARK
                  ? 'bg-blue-950/80 text-blue-300 border-blue-800/60'
                  : 'bg-teal-950/80 text-teal-300 border-teal-500/40'
              }`}>
                NetworkX &bull; Mol* &bull; Web3 Provenance
              </span>
            </div>
          </div>

          {/* Right Header Area with How It Works, Export Report & Theme Switcher */}
          <div className="flex items-center gap-2">
            <HowItWorksModal />

            {data && <ExportReport data={data} diseaseName={currentTerm} />}

            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border text-slate-400 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              <span className={`w-2 h-2 rounded-full ${theme === THEMES.BIOLAB ? 'bg-teal-400 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span>Services Online</span>
            </div>

            {/* 3-Mode Theme Switcher Pill */}
            <ThemeSwitcher />
          </div>
        </header>

        {/* Main Content Area */}
        <main className={`p-4 md:p-8 flex flex-col flex-1 w-full max-w-6xl mx-auto ${!data && !isLoading ? 'justify-center min-h-[calc(100vh-140px)]' : ''}`}>
          {/* Biomedical Research Use Only Disclaimer */}
          <div className={`${getDisclaimerBg()} rounded-xl p-3.5 mb-6 flex items-start gap-3 text-xs shadow-2xs border transition-colors duration-200`}>
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-semibold">Research Use Only Disclaimer:</strong> Genome Vault aggregates public biomedical data 
              from Open Targets, NCBI ClinVar, NCBI GEO, UniProt, RCSB PDB, and AlphaFold DB for automated 
              hypothesis generation and research provenance. This platform does not provide medical or clinical advice.
            </p>
          </div>

          {/* Centered Search Hero */}
          <SearchHeader
            onSearch={handleSearch}
            isLoading={isLoading}
            currentQuery={currentTerm}
            isHero={!data && !isLoading}
          />

          {/* Step-by-Step Pipeline Loader */}
          <PipelineLoader isLoading={isLoading} />

          {error && (
            <div className="p-4 mb-6 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm shadow-xs">
              {error}
            </div>
          )}

          {/* Results Workspace */}
          {data && (
            <div className="space-y-6">
              {/* Module 4: Provenance Header Badge */}
              <ProvenanceBadge provenance={data.provenance} />

              {/* Module 3: Evidence Summary */}
              <EvidenceSummary summary={data.summary} />

              {/* Grid layout for Knowledge Graph & 3D Protein Structure */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Module 3: Knowledge Graph */}
                <div className="h-[460px]">
                  <KnowledgeGraph graphData={data.graph} />
                </div>

                {/* Module 2: 3D Protein Conformation */}
                <div className="h-[460px]">
                  <ProteinViewer3D gene={selectedGene} />
                </div>
              </div>

              {/* Module 2: Multi-Criteria Gene Ranking Controller & Dynamic S(g) */}
              <GeneRankingController
                diseaseQuery={currentTerm || data.disease}
                initialWeights={data.ranking_weights}
                onWeightsChange={(newW) => setRankingWeights(newW)}
                isAIMode={isAIMode}
                setIsAIMode={setIsAIMode}
                genes={sortedGenes.length > 0 ? sortedGenes : data.genes}
              />

              {/* Module 2: Genes & ClinVar Variants Table */}
              <GeneVariantTable
                genes={sortedGenes.length > 0 ? sortedGenes : data.genes}
                selectedGene={selectedGene}
                onSelectGene={(gene) => setSelectedGene(gene)}
                activeWeights={rankingWeights}
              />

              {/* Module 1: Discovered Datasets & Evidence */}
              <DatasetPanel datasets={data.datasets} discovery={data.discovery} isLoading={isLoading} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
