import os
from typing import List, Optional

try:
    from pydantic_settings import BaseSettings
except ImportError:
    try:
        from pydantic import BaseSettings  # Pydantic v1 fallback
    except ImportError:
        from pydantic import BaseModel as BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = os.getenv("APP_NAME", "Genome Vault API")
    PORT: int = int(os.getenv("PORT", "8000"))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "*"
    ]
    
    # SQLite
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./genome_vault.db")
    
    # Public Biomedical APIs
    NCBI_EMAIL: str = os.getenv("NCBI_EMAIL", "researcher@example.com")
    NCBI_API_KEY: Optional[str] = os.getenv("NCBI_API_KEY")
    OPEN_TARGETS_URL: str = os.getenv("OPEN_TARGETS_URL", "https://api.platform.opentargets.org/api/v4/graphql")
    CLINVAR_BASE_URL: str = os.getenv("CLINVAR_BASE_URL", "https://eutils.ncbi.nlm.nih.gov/entrez/eutils")
    GEO_BASE_URL: str = os.getenv("GEO_BASE_URL", "https://eutils.ncbi.nlm.nih.gov/entrez/eutils")
    UNIPROT_API_URL: str = os.getenv("UNIPROT_API_URL", "https://rest.uniprot.org/uniprotkb")
    RCSB_PDB_URL: str = os.getenv("RCSB_PDB_URL", "https://data.rcsb.org/rest/v1/core/entry")
    ALPHAFOLD_URL: str = os.getenv("ALPHAFOLD_URL", "https://alphafold.ebi.ac.uk/api/prediction")
    
    # LLM Settings
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "mock")
    LLM_API_KEY: Optional[str] = os.getenv("LLM_API_KEY")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-4o-mini")
    
    # Blockchain / Polygon Amoy
    POLYGON_RPC_URL: str = os.getenv("POLYGON_RPC_URL", "https://rpc-amoy.polygon.technology/")
    PROVENANCE_CONTRACT_ADDRESS: str = os.getenv("PROVENANCE_CONTRACT_ADDRESS", "0x0000000000000000000000000000000000000000")

settings = Settings()
