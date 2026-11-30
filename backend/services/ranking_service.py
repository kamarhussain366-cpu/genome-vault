from typing import Dict, Any, List, Optional
from models.schemas import (
    GeneDetail,
    OpenTargetsTargetAssociation,
    GeneScoreBreakdown,
    RankingWeights,
    AIWeightRecommendationResponse
)

def compute_gene_scores(
    gene: GeneDetail,
    ot_assoc: Optional[OpenTargetsTargetAssociation] = None,
    weights: Optional[RankingWeights] = None
) -> GeneScoreBreakdown:
    """
    Computes normalized sub-scores in [0, 1] for candidate gene g:
      - V(g): Variant signals (ClinVar pathogenic/likely pathogenic variant density)
      - R(g): Review quality (ClinVar review star rating & UniProt curation confidence)
      - T(g): Target evidence (Open Targets association score & 3D structure availability)
      - S(g): Composite score = w1*V(g) + w2*R(g) + w3*T(g)
    """
    if weights is None:
        weights = RankingWeights(w1_variant=0.40, w2_review=0.30, w3_target=0.30)

    # 1. Variant Signals V(g) in [0, 1]
    # ClinVar pathogenic counts, pathogenic proportion, and high-impact changes
    pathogenic_count = 0
    likely_pathogenic_count = 0
    total_variants = len(gene.variants)

    for v in gene.variants:
        sig = (v.clinical_significance or "").lower()
        if "pathogenic" in sig and "conflict" not in sig:
            if "likely" in sig:
                likely_pathogenic_count += 1
            else:
                pathogenic_count += 1

    if total_variants > 0:
        raw_v = (pathogenic_count * 1.0 + likely_pathogenic_count * 0.7) / min(total_variants, 15)
        # Add small volume bonus up to 0.2
        volume_factor = min(total_variants / 15.0, 1.0) * 0.2
        v_score = min(max(raw_v * 0.8 + volume_factor, 0.0), 1.0)
    else:
        v_score = 0.40  # baseline conservative score if variants not retrieved

    # 2. Review Quality R(g) in [0, 1]
    # ClinVar review stars (0 to 4 normalized by /4) + UniProt reviewed curation
    if total_variants > 0:
        avg_stars = sum(v.star_rating for v in gene.variants) / total_variants
        star_norm = min(max(avg_stars / 4.0, 0.0), 1.0)
    else:
        star_norm = 0.50

    uniprot_curated = 1.0 if (gene.protein and gene.protein.accession) else 0.4
    r_score = min(max((star_norm * 0.65) + (uniprot_curated * 0.35), 0.0), 1.0)

    # 3. Target Evidence T(g) in [0, 1]
    # Open Targets association score + 3D coordinate coverage (PDB crystals / AlphaFold)
    ot_score = ot_assoc.association_score if ot_assoc else (gene.score or 0.60)
    ot_norm = min(max(float(ot_score), 0.0), 1.0)

    has_exp_pdb = any(s.type == "experimental_pdb" for s in gene.structures)
    has_alphafold = any(s.type == "predicted_alphafold" for s in gene.structures)
    struct_score = 1.0 if (has_exp_pdb and has_alphafold) else (0.85 if has_exp_pdb else (0.70 if has_alphafold else 0.30))

    t_score = min(max((ot_norm * 0.70) + (struct_score * 0.30), 0.0), 1.0)

    # Composite S(g)
    composite = (weights.w1_variant * v_score) + (weights.w2_review * r_score) + (weights.w3_target * t_score)
    composite = min(max(composite, 0.0), 1.0)

    return GeneScoreBreakdown(
        variant_signal=round(v_score, 3),
        review_quality=round(r_score, 3),
        target_evidence=round(t_score, 3),
        ranking_score=round(composite, 3)
    )

def recommend_ai_weights(disease_query: str) -> AIWeightRecommendationResponse:
    """
    Recommends optimal (w1, w2, w3) weighting based on disease genetic architecture:
    - Monogenic / Mendelian (e.g. cystic fibrosis, ALS, Huntington): High V(g)
    - Somatic Oncogenic (e.g. breast cancer, ovarian cancer): High V(g) & R(g)
    - Complex Polygenic (e.g. Alzheimer's, diabetes, cardiovascular): High T(g) (genome-wide association & pathway targets)
    """
    q = disease_query.lower()

    if any(k in q for k in ["cystic fibrosis", "huntington", "duchenne", "monogenic", "mendelian", "sickle"]):
        weights = RankingWeights(
            w1_variant=0.60,
            w2_review=0.25,
            w3_target=0.15,
            disease_type="Monogenic / Mendelian",
            rationale="Mendelian architecture prioritizes high-penetrance pathogenic variants V(g) with verified review quality R(g)."
        )
        cat = "Monogenic Rare Disease"
        rationale = weights.rationale
    elif any(k in q for k in ["cancer", "tumor", "carcinoma", "neoplasm", "melanoma", "leukemia", "lymphoma"]):
        weights = RankingWeights(
            w1_variant=0.45,
            w2_review=0.35,
            w3_target=0.20,
            disease_type="Oncogenic / Somatic Risk",
            rationale="Oncological profiling balances high-impact germline/somatic variant hotspots V(g) with expert-panel review quality R(g)."
        )
        cat = "Oncology & Tumor Genetics"
        rationale = weights.rationale
    elif any(k in q for k in ["alzheimer", "dementia", "diabetes", "cardiovascular", "hypertension", "atherosclerosis", "asthma", "polygenic"]):
        weights = RankingWeights(
            w1_variant=0.30,
            w2_review=0.30,
            w3_target=0.40,
            disease_type="Complex / Polygenic",
            rationale="Multifactorial polygenic etiology emphasizes genome-wide target association and 3D druggability T(g) alongside variant signals."
        )
        cat = "Complex Polygenic Disorder"
        rationale = weights.rationale
    else:
        weights = RankingWeights(
            w1_variant=0.40,
            w2_review=0.30,
            w3_target=0.30,
            disease_type="General Biomedical Target",
            rationale="Balanced multi-criteria weighting across variant burden V(g), review consensus R(g), and multi-omic evidence T(g)."
        )
        cat = "General Disease Association"
        rationale = weights.rationale

    return AIWeightRecommendationResponse(
        disease=disease_query,
        disease_category=cat,
        recommended_weights=weights,
        rationale=rationale
    )
