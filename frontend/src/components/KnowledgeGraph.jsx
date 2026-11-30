import React, { useRef, useState, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { Share2, RefreshCw, ZoomIn, ZoomOut, ExternalLink, Info, X, Database } from 'lucide-react';

const NODE_COLORS = {
  disease: '#2563eb',   // Blue
  gene: '#059669',      // Emerald
  protein: '#7c3aed',   // Violet
  variant: '#d97706',   // Amber
  structure: '#0d9488', // Teal
  drug: '#e11d48',      // Rose
  dataset: '#475569'    // Slate
};

export default function KnowledgeGraph({ graphData }) {
  const fgRef = useRef();
  const [selectedNode, setSelectedNode] = useState(null);

  const formattedData = useMemo(() => {
    if (!graphData || !graphData.nodes) {
      return { nodes: [], links: [] };
    }
    return {
      nodes: graphData.nodes.map((n) => ({
        ...n,
        color: NODE_COLORS[n.type?.toLowerCase()] || n.color || '#2563eb'
      })),
      links: graphData.links.map((l) => ({ ...l }))
    };
  }, [graphData]);

  const handleZoomReset = () => {
    if (fgRef.current) {
      fgRef.current.zoomToFit(400, 20);
    }
  };

  const handleZoomIn = () => {
    if (fgRef.current) {
      fgRef.current.zoom(fgRef.current.zoom() * 1.3, 300);
    }
  };

  const handleZoomOut = () => {
    if (fgRef.current) {
      fgRef.current.zoom(fgRef.current.zoom() / 1.3, 300);
    }
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col h-full shadow-xs relative">
      {/* 1. Header with Controls */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-3 gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Biomedical Knowledge Graph
            </h2>
            <p className="text-xs text-slate-500">
              Interactive multi-omic entity network &bull; Click any node to inspect
            </p>
          </div>
        </div>

        {/* Zoom & Pan Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomReset}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
            title="Fit to Screen"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Top Color Legend */}
      <div className="flex flex-wrap items-center gap-3 pb-2 text-[11px] text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          <span className="font-semibold text-slate-800">Disease</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          <span className="font-semibold text-slate-800">Gene</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
          <span className="font-semibold text-slate-800">Protein</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span>
          <span className="font-semibold text-slate-800">Variant</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
          <span className="font-semibold text-slate-800">Structure</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
          <span className="font-semibold text-slate-800">Drug</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
          <span className="font-semibold text-slate-800">Dataset</span>
        </div>
      </div>

      {/* 3. Graph Canvas */}
      <div className="relative flex-1 min-h-[340px] bg-slate-50/80 rounded-xl border border-slate-200 overflow-hidden">
        {formattedData.nodes.length > 0 ? (
          <ForceGraph2D
            ref={fgRef}
            width={580}
            height={340}
            graphData={formattedData}
            nodeLabel={(node) => `${node.type.toUpperCase()}: ${node.label}`}
            nodeColor={(node) => node.color || '#2563eb'}
            nodeVal={(node) => node.val || 12}
            linkColor={() => '#cbd5e1'}
            linkDirectionalArrowLength={4}
            linkDirectionalArrowRelPos={1}
            linkDirectionalParticles={1}
            linkDirectionalParticleSpeed={0.005}
            backgroundColor="#f8fafc"
            onNodeClick={handleNodeClick}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">
            No knowledge graph nodes mapped.
          </div>
        )}

        {/* 4. Floating Node Inspector Card */}
        {selectedNode && (
          <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-3.5 shadow-lg z-10 transition-all text-xs">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: selectedNode.color || '#2563eb' }}
                />
                <span className="font-bold text-slate-900 text-sm">{selectedNode.label}</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {selectedNode.type}
                </span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Metadata Preview */}
            <div className="text-slate-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
              {selectedNode.source && (
                <span>Source: <strong className="text-slate-800">{selectedNode.source}</strong></span>
              )}
              {selectedNode.metadata?.clinical_significance && (
                <span>Classification: <strong className="text-amber-700">{selectedNode.metadata.clinical_significance}</strong></span>
              )}
              {selectedNode.metadata?.resolution && (
                <span>Resolution: <strong className="text-slate-800">{selectedNode.metadata.resolution}</strong></span>
              )}
              {selectedNode.metadata?.mechanism_of_action && (
                <span>MOA: <strong className="text-rose-700">{selectedNode.metadata.mechanism_of_action}</strong></span>
              )}
            </div>

            {selectedNode.url && (
              <div className="mt-2 pt-2 border-t border-slate-100 flex justify-end">
                <a
                  href={selectedNode.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Open Database Record</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
