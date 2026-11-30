"""
Genome Vault — Cache Pre-Warmer
================================
Run this ONCE after first install (or any time the cache DB is wiped):

    cd backend
    python prewarm_cache.py

It fires the full research pipeline for a list of demo diseases, writes
the results to the SQLite `api_cache` table, so the app works even if
external APIs are slow or unavailable during a demo.
"""

import asyncio
import sys
import os

# Make sure we run from the backend directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ".")

from database import init_db
from agents.workflow import research_agent_workflow
from services.provenance_service import provenance_service
from services.discovery_service import discovery_service
from services.genomics_service import genomics_service
import datetime

DEMO_DISEASES = [
    "Alzheimer's disease",
    "breast cancer",
    "type 2 diabetes",
    "amyotrophic lateral sclerosis",
    "Parkinson's disease",
]


async def prewarm(disease: str):
    print(f"\n{'='*60}")
    print(f"  Pre-warming: {disease}")
    print(f"{'='*60}")
    try:
        # 1. Discovery + Genomics + Graph + Evidence (full pipeline)
        result = await research_agent_workflow.run(disease_name=disease)
        genes   = result.get("genes", [])
        datasets= result.get("datasets", [])
        discovery = result.get("discovery")
        summary = result.get("summary")
        print(f"  ✓ Pipeline OK  — genes: {len(genes)}, datasets: {len(datasets)}")

        # 2. Provenance hash
        now = datetime.datetime.utcnow().isoformat() + "Z"
        prov = await provenance_service.create_provenance_payload(
            disease_name=disease,
            efo_id=discovery.efo_id if discovery else None,
            datasets=datasets,
            genes=genes,
            ai_summary_text=summary.summary_text if summary else "",
            fetched_at=now
        )
        print(f"  ✓ Provenance  — hash: {prov.report_hash[:16]}…")
    except Exception as exc:
        print(f"  ✗ FAILED for '{disease}': {exc}")
        import traceback
        traceback.print_exc()


async def main():
    print("Genome Vault Cache Pre-Warmer")
    print("Initialising SQLite database …")
    await init_db()

    diseases = sys.argv[1:] if len(sys.argv) > 1 else DEMO_DISEASES
    for disease in diseases:
        await prewarm(disease)
        await asyncio.sleep(1)   # be polite to public APIs

    print("\n✅  Cache pre-warming complete.")
    print("    genome_vault.db now holds fast-path responses for all queried diseases.")


if __name__ == "__main__":
    asyncio.run(main())
