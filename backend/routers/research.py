import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
import json

from database import get_db
from models.schemas import (
    ResearchResponse,
    GeneDetail,
    VerificationRequest,
    VerificationResponse,
    AnchorRequest,
    AnchorResponse,
    DiseaseSearchResponse,
    DiseaseDiscoveryPayload,
    GenomicsPayload,
    KnowledgeGraphData,
    AIWeightRecommendationRequest,
    AIWeightRecommendationResponse,
    RankingWeights
)
from services.discovery_service import discovery_service
from services.genomics_service import genomics_service
from services.graph_service import graph_service
from services.provenance_service import provenance_service
from services.ranking_service import compute_gene_scores, recommend_ai_weights
from agents.workflow import research_agent_workflow

router = APIRouter(prefix="/api", tags=["Biomedical Research & Provenance"])

@router.get("/discovery", response_model=DiseaseDiscoveryPayload)
async def get_disease_discovery(
    disease: str = Query(..., description="Disease name or phenotype to discover across Open Targets, NCBI GEO, and ClinVar"),
    db = Depends(get_db)
):
    """Module 1: Open Targets, NCBI GEO, ClinVar dataset discovery."""
    return await discovery_service.discover_disease_data(disease)

@router.get("/genomics", response_model=GenomicsPayload)
async def get_genomics_data(
    disease: str = Query(..., description="Disease query to retrieve associated genes, ClinVar variants, UniProt proteins & 3D structures"),
    db = Depends(get_db)
):
    """Module 2: Fetches disease-associated genes, clinical variants, UniProt mappings, and RCSB/AlphaFold structures."""
    return await genomics_service.get_genomics_payload(disease)

@router.get("/gene/{symbol}", response_model=GeneDetail)
async def get_gene_info(symbol: str):
    """Module 2: Complete single-gene dossier with ClinVar variants, UniProt annotations, and 3D PDB/AlphaFold models."""
    return await genomics_service.get_gene_detail(symbol)

@router.get("/research", response_model=ResearchResponse)
async def get_full_research_pipeline(
    disease: str = Query(..., description="Disease query to run multi-agent LangGraph workflow"),
    db = Depends(get_db)
):
    """Module 3: Executes LangGraph multi-agent orchestration with strict source claim verification."""
    return await search_disease(q=disease, db=db)

@router.post("/ai-weights", response_model=AIWeightRecommendationResponse)
async def get_ai_recommended_weights(payload: AIWeightRecommendationRequest):
    """
    Module 2/3: Evaluates disease etiology profile and recommends optimal
    multi-criteria weights (w1_variant, w2_review, w3_target) with a scientific rationale.
    """
    return recommend_ai_weights(payload.disease_query)

@router.get("/ai-weights", response_model=AIWeightRecommendationResponse)
async def get_ai_weights_get(disease: str = Query(..., description="Disease name or query")):
    """
    GET variant for fetching AI-recommended ranking weights for disease query.
    """
    return recommend_ai_weights(disease)

@router.get("/search", response_model=ResearchResponse)
async def search_disease(
    q: str = Query(..., description="Disease or phenotype query, e.g. Alzheimer's disease, Breast cancer"),
    db = Depends(get_db)
):
    """
    Unified end-to-end multi-agent endpoint:
    Aggregates Open Targets / GEO datasets, ClinVar variants, UniProt structures,
    computes multi-criteria gene ranking scores S(g), constructs NetworkX knowledge graph,
    generates AI summary, and produces SHA-256 provenance hash.
    """
    now_iso = datetime.datetime.utcnow().isoformat() + "Z"

    # 1. Multi-Agent Pipeline Execution (Module 1, 2, 3)
    agent_output = await research_agent_workflow.run(disease_name=q)
    discovery = agent_output["discovery"]
    datasets = agent_output["datasets"]
    genes = agent_output["genes"]
    graph_data = agent_output["graph"]
    summary = agent_output["summary"]
    claims_verified = agent_output["claims_verified"]
    mode = agent_output["mode"]

    # 2. Dynamic Multi-Criteria Gene Ranking Engine: compute S(g) = w1*V + w2*R + w3*T
    ai_weight_resp = recommend_ai_weights(q)
    active_weights = ai_weight_resp.recommended_weights

    # Map Open Targets associations by symbol for quick lookup
    ot_map = {a.gene_symbol.upper(): a for a in (discovery.opentargets_associations if discovery else [])}

    scored_genes: List[GeneDetail] = []
    for g in genes:
        ot_assoc = ot_map.get(g.symbol.upper())
        breakdown = compute_gene_scores(g, ot_assoc, active_weights)
        g.score_breakdown = breakdown
        g.ranking_score = breakdown.ranking_score
        scored_genes.append(g)

    # Sort genes descending by ranking_score S(g)
    scored_genes.sort(key=lambda item: item.ranking_score or 0.0, reverse=True)

    # 3. Cryptographic Provenance Payload (Module 4)
    provenance = await provenance_service.create_provenance_payload(
        disease_name=q,
        efo_id=discovery.efo_id,
        datasets=datasets,
        genes=scored_genes,
        ai_summary_text=summary.summary_text,
        fetched_at=now_iso
    )

    genomics_summary = GenomicsPayload(
        disease_query=q,
        genes=scored_genes,
        total_genes=len(scored_genes),
        total_variants=sum(len(g.variants) for g in scored_genes),
        cached_at=now_iso
    )

    return ResearchResponse(
        query=q,
        disease=discovery.disease_name,
        discovery=discovery,
        genomics=genomics_summary,
        datasets=datasets,
        genes=scored_genes,
        ranking_weights=active_weights,
        graph=graph_data,
        knowledge_graph=graph_data,
        summary=summary,
        ai_summary=summary,
        provenance=provenance,
        claims_verified=claims_verified,
        mode=mode,
        fetched_at=now_iso
    )

# ----------------- Module 4: Provenance Endpoints -----------------
@router.post("/provenance/anchor", response_model=AnchorResponse)
async def anchor_report_provenance(request: AnchorRequest, db = Depends(get_db)):
    """
    Module 4: Anchors report hash to Polygon Amoy or local cryptographic ledger.
    """
    return await provenance_service.anchor_provenance(request)

@router.post("/provenance/verify", response_model=VerificationResponse)
async def verify_report_provenance(request: VerificationRequest, db = Depends(get_db)):
    """
    Module 4: Verifies report SHA-256 hash or checks integrity of uploaded research payload.
    """
    return await provenance_service.verify_provenance(request)

@router.post("/verify", response_model=VerificationResponse)
async def legacy_verify_provenance(request: VerificationRequest, db = Depends(get_db)):
    """Backward-compatible route for verification."""
    return await provenance_service.verify_provenance(request)
