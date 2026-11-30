import React from 'react';
import { Database, ExternalLink, Dna, FileText, Layers, Calendar, Users, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

export default function DatasetPanel({ datasets = [], discovery = null, isLoading = false }) {
  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs animate-pulse">
        <div className="h-6 w-48 bg-slate-200 rounded-md mb-4"></div>
        <div className="h-20 bg-slate-100 rounded-xl mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-36 bg-slate-100 rounded-xl"></div>
          <div className="h-36 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Derive datasets from discovery payload if present, or fallback to datasets prop
  const geoDatasets = discovery?.geo_datasets || datasets || [];
  const otAssociations = discovery?.opentargets_associations || [];
  const clinvarSummary = discovery?.clinvar_summary;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 shadow-xs">
      {/* 1. Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-50 border border-teal-100 rounded-xl text-teal-600">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Biomedical Data Discovery & Evidence
            </h2>
            <p className="text-xs text-slate-500">
              Live multi-source synthesis: Open Targets Platform &bull; NCBI GEO &bull; NCBI ClinVar
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {discovery?.cached_at && (
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>SQLite Cached</span>
            </span>
          )}
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
            {geoDatasets.length} GEO Datasets &bull; {otAssociations.length} Targets
          </span>
        </div>
      </div>

      {/* 2. Disease Overview Banner */}
      {discovery && (
        <div className="bg-gradient-to-r from-teal-50/60 via-slate-50/70 to-blue-50/50 border border-teal-200/60 rounded-xl p-4.5 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">{discovery.disease_name}</h3>
              {discovery.efo_id && (
                <a
                  href={`https://platform.opentargets.org/disease/${discovery.efo_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-blue-100/80 text-blue-800 border border-blue-200 hover:bg-blue-200 transition-colors"
                  title="View on Open Targets Ontology"
                >
                  <span>{discovery.efo_id}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {clinvarSummary && (
              <a
                href={clinvarSummary.direct_search_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-slate-600 hover:text-blue-600 flex items-center gap-1 transition-colors"
              >
                <span>ClinVar: ~{clinvarSummary.total_records_found.toLocaleString()} records</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
          </div>
          {discovery.disease_description && (
            <p className="text-xs text-slate-600 leading-relaxed font-normal">
              {discovery.disease_description}
            </p>
          )}
        </div>
      )}

      {/* 3. Open Targets Genetic Associations Table */}
      {otAssociations.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Dna className="w-4 h-4 text-blue-600" />
              <h4 className="text-sm font-bold text-slate-900">
                Open Targets Prioritized Target Associations
              </h4>
            </div>
            <span className="text-[11px] text-slate-400">Ranked by association score</span>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-4">Gene Symbol</th>
                  <th className="py-2.5 px-4">Approved Name / Ensembl ID</th>
                  <th className="py-2.5 px-4 w-44">Overall Association</th>
                  <th className="py-2.5 px-4 text-right">Evidence Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {otAssociations.slice(0, 5).map((target) => (
                  <tr key={target.ensembl_id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-blue-600 font-mono text-xs">
                      {target.gene_symbol}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      <div className="font-medium text-slate-800">{target.gene_name || 'Target Gene'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{target.ensembl_id}</div>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/60">
                          <div
                            className="bg-blue-600 h-full rounded-full transition-all"
                            style={{ width: `${Math.min(100, Math.max(10, target.association_score * 100))}%` }}
                          />
                        </div>
                        <span className="font-mono font-semibold text-[11px] text-slate-700">
                          {target.association_score.toFixed(3)}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <a
                        href={target.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 font-medium text-[11px] transition-colors"
                      >
                        <span>Evidence</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. NCBI GEO Expression Datasets Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <h4 className="text-sm font-bold text-slate-900">
              NCBI GEO (Gene Expression Omnibus) Datasets
            </h4>
          </div>
          <span className="text-[11px] text-slate-500">{geoDatasets.length} expression cohorts found</span>
        </div>

        {geoDatasets.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
            No NCBI GEO expression datasets found for this disease.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {geoDatasets.map((ds) => (
              <div
                key={ds.id}
                className="bg-slate-50/70 border border-slate-200 hover:border-teal-300 hover:bg-white rounded-xl p-4 transition-all flex flex-col justify-between shadow-2xs group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200">
                      {ds.accession}
                    </span>
                    {ds.publication_date && (
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {ds.publication_date}
                      </span>
                    )}
                  </div>

                  <h5 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-teal-700 transition-colors">
                    {ds.title}
                  </h5>

                  {ds.summary && (
                    <p className="text-[11px] text-slate-600 mt-2 line-clamp-3 leading-relaxed font-normal">
                      {ds.summary}
                    </p>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                  <div className="text-slate-500">
                    <span>{ds.organism}</span>
                    {ds.sample_count && (
                      <span className="ml-1.5 font-medium text-slate-700">
                        ({ds.sample_count} samples)
                      </span>
                    )}
                  </div>

                  <a
                    href={ds.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-teal-600 hover:text-teal-700 hover:underline transition-colors"
                  >
                    <span>View on GEO</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Source Attribution & Timestamp Footer */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-500">Integrations:</span>
          <span>{discovery?.sources_queried?.join(" • ") || "Open Targets • NCBI GEO • NCBI ClinVar"}</span>
        </div>
        {discovery?.cached_at && (
          <span className="font-mono text-[10px]">
            Synced: {new Date(discovery.cached_at).toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}
