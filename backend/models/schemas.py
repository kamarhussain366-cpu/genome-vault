from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# ----------------- Module 1: Discovery -----------------
class DatasetItem(BaseModel):
    id: str
    title: str
    source: str
    accession: str
    organism: str = "Homo sapiens"
    sample_count: Optional[int] = None
    url: str
    summary: Optional[str] = None
    gds_type: Optional[str] = None
    publication_date: Optional[str] = None

class OpenTargetsTargetAssociation(BaseModel):
    ensembl_id: str
    gene_symbol: str
    gene_name: Optional[str] = None
    association_score: float
    datatype_scores: Dict[str, float] = {}
    url: str

class ClinVarGeneSummary(BaseModel):
    gene_symbol: str
    total_variants: int = 0
    pathogenic_variants: int = 0
    url: str

class ClinVarDiscoverySummary(BaseModel):
    query: str
    total_records_found: int = 0
    top_genes: List[ClinVarGeneSummary] = []
    direct_search_url: str

class DiseaseDiscoveryPayload(BaseModel):
    disease_query: str
    disease_name: str
    efo_id: Optional[str] = None
    disease_description: Optional[str] = None
    geo_datasets: List[DatasetItem] = []
    opentargets_associations: List[OpenTargetsTargetAssociation] = []
    clinvar_summary: Optional[ClinVarDiscoverySummary] = None
    sources_queried: List[str] = ["Open Targets", "NCBI GEO", "NCBI ClinVar"]
    cached_at: Optional[str] = None

class DiseaseSearchResponse(BaseModel):
    query: str
    disease_name: str
    efo_id: Optional[str] = None
    datasets: List[DatasetItem] = []
    total_datasets: int = 0

# ----------------- Module 2: Genomics & Structures -----------------
class VariantRecord(BaseModel):
    variation_id: str
    variant_id: str
    name: str
    hgvs: Optional[str] = None
    gene_symbol: str
    variant_type: Optional[str] = None
    clinical_significance: str
    germline_classification: Optional[str] = None
    review_status: str
    star_rating: int
    phenotype: Optional[str] = None
    chromosomal_change: Optional[str] = None
    clinvar_url: str

class ProteinAnnotation(BaseModel):
    accession: str
    gene_symbol: str
    protein_name: str
    function_summary: Optional[str] = None
    sequence_length: Optional[int] = None
    pdb_ids: List[str] = []
    uniprot_url: str

class StructureRecord(BaseModel):
    structure_id: str
    type: str
    title: str
    experimental_method: Optional[str] = None
    resolution: Optional[str] = None
    resolution_val: Optional[float] = None
    plddt_score: Optional[float] = None
    confidence_category: Optional[str] = None
    uniprot_id: str
    download_url: str
    format: str = "cif"

class GeneScoreBreakdown(BaseModel):
    variant_signal: float = Field(0.0, description="V(g): ClinVar pathogenic signals, normalized in [0, 1]")
    review_quality: float = Field(0.0, description="R(g): Review stars and UniProt curation confidence, normalized in [0, 1]")
    target_evidence: float = Field(0.0, description="T(g): Open Targets association and 3D structural coverage, in [0, 1]")
    ranking_score: float = Field(0.0, description="S(g) = w1*V + w2*R + w3*T composite score, in [0, 1]")

class RankingWeights(BaseModel):
    w1_variant: float = Field(0.40, description="Weight for Variant Signals V(g)")
    w2_review: float = Field(0.30, description="Weight for Review Quality R(g)")
    w3_target: float = Field(0.30, description="Weight for Target Evidence T(g)")
    rationale: Optional[str] = None
    disease_type: Optional[str] = "Complex / Multifactorial"

class AIWeightRecommendationRequest(BaseModel):
    disease_query: str

class AIWeightRecommendationResponse(BaseModel):
    disease: str
    disease_category: str
    recommended_weights: RankingWeights
    rationale: str

class GeneDetail(BaseModel):
    symbol: str
    name: str
    entrez_id: Optional[str] = None
    uniprot_id: Optional[str] = None
    protein: Optional[ProteinAnnotation] = None
    score: Optional[float] = None
    variants: List[VariantRecord] = []
    structures: List[StructureRecord] = []
    score_breakdown: Optional[GeneScoreBreakdown] = None
    ranking_score: Optional[float] = None
    cached_at: Optional[str] = None

class GenomicsPayload(BaseModel):
    disease_query: str
    genes: List[GeneDetail] = []
    total_genes: int = 0
    total_variants: int = 0
    cached_at: Optional[str] = None

# ----------------- Module 3: Knowledge Graph -----------------
class GraphNode(BaseModel):
    id: str
    label: str
    type: str
    val: int = 15
    color: Optional[str] = None
    source: Optional[str] = None
    url: Optional[str] = None
    metadata: Dict[str, Any] = {}

class GraphLink(BaseModel):
    source: str
    target: str
    relationship: str

class KnowledgeGraphData(BaseModel):
    nodes: List[GraphNode]
    links: List[GraphLink]
    total_nodes: int = 0
    total_edges: int = 0

# ----------------- Module 3: Synthesis & Evidence -----------------
class ReportSection(BaseModel):
    title: str
    content: str
    claims: List[str] = []

class EvidenceSummary(BaseModel):
    summary_text: str
    overview: Optional[str] = None
    genetic_drivers: Optional[str] = None
    structural_insights: Optional[str] = None
    therapeutic_targets: Optional[str] = None
    next_steps: Optional[str] = None
    sections: List[ReportSection] = []
    key_findings: List[str] = []
    citations: List[Dict[str, str]] = []
    generated_by: str
    mode: str = "deterministic_grounded"
    claims_verified: int = 0
    confidence_score: float = 0.95
    disclaimer: str = "Findings aggregated from public databases (Open Targets, ClinVar, GEO, UniProt, RCSB PDB, AlphaFold DB) for research purposes only."

# ----------------- Module 4: Provenance -----------------
class SourceCitation(BaseModel):
    database: str
    id: str
    url: str

class ProvenancePayload(BaseModel):
    report_hash: str = Field(..., description="Canonical 0x-prefixed SHA-256 fingerprint")
    disease_query: str
    source_ids: List[str] = []
    source_citations: List[SourceCitation] = []
    timestamp: str
    chain_id: int = 80002  # Polygon Amoy Testnet
    network: str = "Polygon Amoy (Chain 80002)"
    contract_address: str
    is_anchored: bool = False
    tx_hash: Optional[str] = None
    attestor: Optional[str] = None
    explorer_url: Optional[str] = None
    verification_status: str = "Authentic Off-Chain Signature"

class AnchorRequest(BaseModel):
    report_hash: str
    disease_name: str
    source_ids: List[str] = []
    tx_hash: Optional[str] = None
    attestor_address: Optional[str] = None
    mode: str = "polygon_amoy"  # 'polygon_amoy' or 'local_ledger'

class AnchorResponse(BaseModel):
    success: bool
    report_hash: str
    tx_hash: Optional[str] = None
    network: str
    attestor_address: Optional[str] = None
    is_anchored: bool
    message: str
    explorer_url: Optional[str] = None

class VerificationRequest(BaseModel):
    report_hash: Optional[str] = None
    payload_json: Optional[Dict[str, Any]] = None

class VerificationResponse(BaseModel):
    is_valid: bool
    status: str  # 'VERIFIED_AUTHENTIC' or 'TAMPERED_OR_NOT_FOUND'
    report_hash: str
    computed_hash: Optional[str] = None
    disease_name: Optional[str] = None
    source_ids: List[str] = []
    timestamp: Optional[str] = None
    network: Optional[str] = None
    tx_hash: Optional[str] = None
    attestor: Optional[str] = None
    is_anchored: bool = False
    message: str

# ----------------- Root Aggregation Response -----------------
class ResearchResponse(BaseModel):
    query: str
    disease: str
    discovery: Optional[DiseaseDiscoveryPayload] = None
    genomics: Optional[GenomicsPayload] = None
    datasets: List[DatasetItem] = []
    genes: List[GeneDetail] = []
    ranking_weights: Optional[RankingWeights] = None
    graph: KnowledgeGraphData
    knowledge_graph: Optional[KnowledgeGraphData] = None
    summary: EvidenceSummary
    ai_summary: Optional[EvidenceSummary] = None
    provenance: ProvenancePayload
    claims_verified: int = 0
    mode: str = "deterministic_grounded"
    fetched_at: Optional[str] = None
