import networkx as nx
from typing import List, Dict, Any, Optional
from models.schemas import (
    KnowledgeGraphData,
    GraphNode,
    GraphLink,
    GeneDetail,
    DatasetItem,
    DiseaseDiscoveryPayload
)

class GraphService:
    """
    Module 3: Directed Biomedical Knowledge Graph Builder
    Constructs a NetworkX directed graph connecting:
    Disease -> Gene -> Variant / Protein -> Structure / Drug Target / Dataset Evidence
    """

    # Color palette tailored for crisp scientific light background
    COLOR_MAP = {
        "disease": "#2563eb",   # Vibrant Blue
        "gene": "#059669",      # Emerald Green
        "protein": "#7c3aed",   # Violet
        "variant": "#d97706",   # Amber / Orange
        "structure": "#0d9488", # Teal
        "drug": "#e11d48",      # Rose / Ruby
        "dataset": "#475569"    # Slate Gray
    }

    def build_knowledge_graph(
        self,
        disease_name: str,
        genes: List[GeneDetail],
        datasets: List[DatasetItem],
        discovery: Optional[DiseaseDiscoveryPayload] = None
    ) -> KnowledgeGraphData:
        G = nx.DiGraph()

        # 1. Disease Root Node
        efo_id = discovery.efo_id if discovery else None
        disease_node_id = f"disease:{disease_name.lower().replace(' ', '_')}"
        G.add_node(
            disease_node_id,
            label=disease_name.title(),
            type="disease",
            val=30,
            color=self.COLOR_MAP["disease"],
            source="Open Targets Ontology" if efo_id else "User Query",
            url=f"https://platform.opentargets.org/disease/{efo_id}" if efo_id else None,
            metadata={
                "efo_id": efo_id,
                "category": "phenotype",
                "description": discovery.disease_description if discovery else None
            }
        )

        # 2. Genes & Relationships
        for gene in genes:
            gene_node_id = f"gene:{gene.symbol}"
            G.add_node(
                gene_node_id,
                label=gene.symbol,
                type="gene",
                val=22,
                color=self.COLOR_MAP["gene"],
                source="HGNC / NCBI Gene",
                url=f"https://www.ncbi.nlm.nih.gov/gene/?term={gene.symbol}",
                metadata={
                    "name": gene.name,
                    "entrez_id": gene.entrez_id,
                    "score": gene.score
                }
            )
            G.add_edge(disease_node_id, gene_node_id, relationship="ASSOCIATED_WITH")

            # 3. Variants (ClinVar)
            for var in (gene.variants or [])[:4]:  # Top 4 per gene
                var_uid = var.variation_id or var.variant_id
                var_node_id = f"variant:{var_uid}"
                G.add_node(
                    var_node_id,
                    label=var_uid,
                    type="variant",
                    val=12,
                    color=self.COLOR_MAP["variant"],
                    source="NCBI ClinVar",
                    url=var.clinvar_url,
                    metadata={
                        "name": var.name,
                        "clinical_significance": var.clinical_significance,
                        "review_status": var.review_status,
                        "stars": var.star_rating,
                        "chromosomal_change": var.chromosomal_change
                    }
                )
                G.add_edge(gene_node_id, var_node_id, relationship="HAS_VARIANT")

            # 4. Protein (UniProt)
            protein_acc = gene.uniprot_id or (gene.protein.accession if gene.protein else None)
            if protein_acc:
                protein_node_id = f"protein:{protein_acc}"
                p_name = gene.protein.protein_name if gene.protein else gene.name
                G.add_node(
                    protein_node_id,
                    label=f"{gene.symbol} ({protein_acc})",
                    type="protein",
                    val=17,
                    color=self.COLOR_MAP["protein"],
                    source="UniProtKB (Swiss-Prot)",
                    url=f"https://www.uniprot.org/uniprotkb/{protein_acc}/entry",
                    metadata={
                        "accession": protein_acc,
                        "protein_name": p_name,
                        "sequence_length": gene.protein.sequence_length if gene.protein else None
                    }
                )
                G.add_edge(gene_node_id, protein_node_id, relationship="ENCODES")

                # 5. Structures (PDB & AlphaFold)
                for struct in (gene.structures or [])[:3]:
                    struct_node_id = f"struct:{struct.structure_id}"
                    G.add_node(
                        struct_node_id,
                        label=struct.structure_id,
                        type="structure",
                        val=14,
                        color=self.COLOR_MAP["structure"],
                        source="RCSB PDB" if struct.type == "experimental_pdb" else "AlphaFold DB",
                        url=f"https://www.rcsb.org/structure/{struct.structure_id}" if struct.type == "experimental_pdb" else f"https://alphafold.ebi.ac.uk/entry/{struct.uniprot_id}",
                        metadata={
                            "type": struct.type,
                            "method": struct.experimental_method,
                            "resolution": struct.resolution,
                            "plddt": struct.plddt_score,
                            "download_url": struct.download_url
                        }
                    )
                    G.add_edge(protein_node_id, struct_node_id, relationship="HAS_STRUCTURE")

                # 6. Drug / Targeted Therapy link (simulated for key targets e.g. Olaparib for BRCA1, Lecanemab for APP/APOE)
                drug_info = self._get_known_drug(gene.symbol)
                if drug_info:
                    drug_node_id = f"drug:{drug_info['name'].lower().replace(' ', '_')}"
                    G.add_node(
                        drug_node_id,
                        label=drug_info["name"],
                        type="drug",
                        val=15,
                        color=self.COLOR_MAP["drug"],
                        source="Open Targets / DrugBank",
                        url=drug_info["url"],
                        metadata={
                            "mechanism_of_action": drug_info["moa"],
                            "phase": drug_info["phase"],
                            "indication": disease_name
                        }
                    )
                    G.add_edge(drug_node_id, gene_node_id, relationship="TARGETED_BY")

        # 7. Expression Datasets (NCBI GEO)
        for ds in datasets[:3]:
            ds_node_id = f"dataset:{ds.accession}"
            G.add_node(
                ds_node_id,
                label=ds.accession,
                type="dataset",
                val=11,
                color=self.COLOR_MAP["dataset"],
                source="NCBI GEO",
                url=ds.url,
                metadata={
                    "title": ds.title,
                    "organism": ds.organism,
                    "sample_count": ds.sample_count
                }
            )
            G.add_edge(disease_node_id, ds_node_id, relationship="EVIDENCE_FROM")

        # Convert NetworkX graph into serializable Pydantic model
        nodes = [
            GraphNode(
                id=node_id,
                label=data.get("label", node_id),
                type=data.get("type", "gene"),
                val=data.get("val", 14),
                color=data.get("color"),
                source=data.get("source"),
                url=data.get("url"),
                metadata=data.get("metadata", {})
            )
            for node_id, data in G.nodes(data=True)
        ]

        links = [
            GraphLink(
                source=u,
                target=v,
                relationship=data.get("relationship", "ASSOCIATED_WITH")
            )
            for u, v, data in G.edges(data=True)
        ]

        return KnowledgeGraphData(
            nodes=nodes,
            links=links,
            total_nodes=len(nodes),
            total_edges=len(links)
        )

    def _get_known_drug(self, gene_symbol: str) -> Optional[Dict[str, str]]:
        sym = gene_symbol.upper()
        drugs = {
            "BRCA1": {
                "name": "Olaparib",
                "moa": "PARP Inhibitor (Synthetic Lethality)",
                "phase": "FDA Approved",
                "url": "https://go.drugbank.com/drugs/DB09074"
            },
            "BRCA2": {
                "name": "Talazoparib",
                "moa": "PARP1/2 Inhibitor",
                "phase": "FDA Approved",
                "url": "https://go.drugbank.com/drugs/DB11760"
            },
            "TP53": {
                "name": "APR-246 (Eprenetapopt)",
                "moa": "p53 Conformation Restorer",
                "phase": "Phase III Trial",
                "url": "https://go.drugbank.com/drugs/DB15228"
            },
            "APOE": {
                "name": "Lecanemab",
                "moa": "Amyloid Beta Protofibril MAb",
                "phase": "FDA Approved",
                "url": "https://go.drugbank.com/drugs/DB14878"
            },
            "APP": {
                "name": "Donanemab",
                "moa": "N3pG Amyloid Beta MAb",
                "phase": "FDA Approved",
                "url": "https://go.drugbank.com/drugs/DB16723"
            },
            "CFTR": {
                "name": "Ivacaftor / Elexacaftor",
                "moa": "CFTR Potentiator & Corrector",
                "phase": "FDA Approved",
                "url": "https://go.drugbank.com/drugs/DB15448"
            }
        }
        return drugs.get(sym)

graph_service = GraphService()
