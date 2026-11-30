# Genome Vault 🧬⛓️

**AI-Powered Biomedical Research & Web3 Provenance Platform**

Genome Vault bridges multi-omic public databases, multi-agent AI synthesis, and blockchain immutability. It allows researchers to investigate diseases, query clinical variants, inspect 3D protein structures (experimental PDB vs predicted AlphaFold), visualize knowledge graphs, and seal research reports with cryptographic provenance on the Polygon Amoy testnet.

---

## 🏛️ System Architecture

1. **Frontend (`/frontend`)**:
   - React (Vite) + Tailwind CSS + Lucide Icons
   - Knowledge Graph: `react-force-graph-2d`
   - 3D Protein Structure Visualizer: `pdbe-molstar`
   - Web3 Provenance: `ethers.js` (v6) connecting to Polygon Amoy Testnet

2. **Backend (`/backend`)**:
   - Python FastAPI with asynchronous REST endpoints
   - SQLite cache (`aiosqlite` & `SQLAlchemy`) for fast response caching and local provenance audit logs
   - Knowledge Graph builder (`networkx`)
   - Biomedical integrations (`biopython`, `httpx`, `requests`): Open Targets, NCBI ClinVar & GEO, UniProt, RCSB PDB, AlphaFold DB
   - Multi-Agent Orchestrator: `langgraph` + `langchain` with automated rule-based fallback when LLM API keys are not provided

3. **Smart Contracts (`/contracts`)**:
   - Solidity `ProvenanceRegistry.sol` deployed on Polygon Amoy testnet for off-chain report SHA-256 fingerprint anchoring and verification

---

## 📁 Project Directory

```text
genome-vault/
├── README.md
├── .env.example
├── .gitignore
├── contracts/
│   └── ProvenanceRegistry.sol
├── backend/
│   ├── requirements.txt
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── models/schemas.py
│   ├── services/
│   │   ├── discovery_service.py
│   │   ├── genomics_service.py
│   │   ├── graph_service.py
│   │   └── provenance_service.py
│   ├── agents/workflow.py
│   └── routers/research.py
└── frontend/
    ├── package.json
    ├── index.html
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── services/api.js
        ├── components/
        │   ├── SearchHeader.jsx
        │   ├── DatasetPanel.jsx
        │   ├── GeneVariantTable.jsx
        │   ├── ProteinViewer3D.jsx
        │   ├── KnowledgeGraph.jsx
        │   ├── EvidenceSummary.jsx
        │   └── ProvenanceBadge.jsx
        └── pages/Dashboard.jsx
```

---

## 🚀 Quickstart Guide

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
cp ../.env.example .env
uvicorn main:app --reload --port 8000
```
Backend API will be running at `http://localhost:8000` with Swagger docs at `http://localhost:8000/docs`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend UI will be running at `http://localhost:5173`.

---

## ⚠️ Scientific & Medical Disclaimer
Data presented in Genome Vault is compiled and aggregated from public repositories (Open Targets, NCBI ClinVar, NCBI GEO, UniProt, RCSB PDB, AlphaFold DB) for research and educational purposes only. It is not intended for diagnostic or clinical decision-making.
