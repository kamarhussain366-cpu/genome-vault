# Genome Vault — Run Guide 🧬

> Step-by-step instructions to run the project on a **fresh Windows laptop** (or any OS).

---

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| **Python** | ≥ 3.11 | [python.org](https://www.python.org/downloads/) |
| **Node.js** | ≥ 18 LTS | [nodejs.org](https://nodejs.org/en/download) |
| **npm** | bundled with Node | — |
| **Git** | any | [git-scm.com](https://git-scm.com) |

---

## 1 — Clone / open the project

```bash
git clone <your-repo-url>
cd genome-vault
```

Or just open the `genome-vault` folder if you already have it.

---

## 2 — Backend setup

```bash
cd backend

# 2a. Create a Python virtual environment
python -m venv venv

# 2b. Activate it
#   Windows (CMD / PowerShell):
venv\Scripts\activate
#   macOS / Linux:
# source venv/bin/activate

# 2c. Install dependencies
pip install -r requirements.txt
```

### Environment variables

```bash
# Copy the example (backend already ships with a working .env)
copy .env .env.backup   # optional backup

# Open .env and check / fill in:
#   NCBI_EMAIL  — required (any email, e.g. your@email.com)
#   NCBI_API_KEY — optional (free at ncbi.nlm.nih.gov/account)
#   LLM_API_KEY  — optional (leave blank → rule-based fallback works fine)
```

> **Note:** `LLM_API_KEY` can stay empty.  
> The platform ships with a fully deterministic evidence synthesizer — no LLM needed.

---

## 3 — Frontend setup

```bash
cd ../frontend

# Install Node dependencies
npm install

# The .env file is already in the repo:
# VITE_API_BASE_URL=http://localhost:8000/api
# If you need to change the backend URL, edit frontend/.env
```

---

## 4 — Start both servers

### Option A — Double-click (Windows only)
```
Double-click  run.bat  in the project root.
```
Two CMD windows open: one for the backend, one for the frontend.

### Option B — Manual (all platforms)

**Terminal 1 — Backend:**
```bash
cd backend
venv\Scripts\activate          # Windows
# source venv/bin/activate    # macOS/Linux
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

---

## 5 — Open in browser

| URL | Purpose |
|---|---|
| `http://localhost:5173` | Genome Vault UI |
| `http://localhost:8000/docs` | FastAPI interactive API docs |
| `http://localhost:8000/health` | Backend health check |

---

## 6 — Pre-warm demo cache (recommended before hackathon demo)

Runs the full pipeline for 5 diseases and stores results in SQLite so the demo works instantly even without internet:

```bash
cd backend
venv\Scripts\activate
python prewarm_cache.py
```

This takes ~60–120 seconds and only needs to be done once per machine.  
The cache is stored in `backend/genome_vault.db`.

---

## 7 — Troubleshooting

### "Could not connect to Genome Vault backend"
The FastAPI backend is not running. Open a terminal and start it:
```bash
cd backend
venv\Scripts\activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### "Port 8000 already in use"
Kill the previous uvicorn process:
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <pid> /F

# macOS/Linux
lsof -i :8000
kill -9 <pid>
```

### "Port 5173 already in use"
Vite auto-selects the next available port (5174, 5175 …). Check the terminal output for the actual URL.

### Slow first search
External APIs (Open Targets, NCBI) can take 10–20 s on first query.  
Run `python prewarm_cache.py` to pre-load the cache.  
Subsequent searches for the same disease return in < 1 s.

### CORS errors in browser console
Ensure the backend `.env` has:
```
CORS_ORIGINS=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173
```
The backend already uses `allow_origins=["*"]` as a safe fallback.

---

## 8 — Key files

| Path | Purpose |
|---|---|
| `backend/main.py` | FastAPI app entry point |
| `backend/config.py` | Settings from env vars |
| `backend/database.py` | SQLite cache + provenance ledger |
| `backend/services/discovery_service.py` | Open Targets + NCBI GEO + ClinVar |
| `backend/services/genomics_service.py` | ClinVar variants + UniProt + PDB/AlphaFold |
| `backend/services/graph_service.py` | NetworkX knowledge graph builder |
| `backend/services/provenance_service.py` | SHA-256 hashing + Polygon Amoy anchoring |
| `backend/agents/workflow.py` | LangGraph multi-agent orchestrator |
| `backend/prewarm_cache.py` | Demo cache pre-warmer |
| `frontend/src/services/api.js` | Axios client → backend REST endpoints |
| `frontend/src/pages/Dashboard.jsx` | Main React workspace |
| `frontend/.env` | Frontend environment variables |
| `contracts/ProvenanceRegistry.sol` | Polygon Amoy provenance smart contract |
| `run.bat` | Windows one-click launcher |
| `.env.example` | All env variables documented |

---

## 9 — Environment variables reference

### `backend/.env`

| Variable | Default | Required | Purpose |
|---|---|---|---|
| `PORT` | `8000` | No | Backend port |
| `HOST` | `0.0.0.0` | No | Backend bind address |
| `CORS_ORIGINS` | see `.env` | No | Allowed frontend origins |
| `NCBI_EMAIL` | `researcher@example.com` | **Yes** | NCBI E-utilities identification |
| `NCBI_API_KEY` | _(empty)_ | No | Raise NCBI rate limit to 10 req/s |
| `LLM_PROVIDER` | `openai` | No | `openai` or `mock` |
| `LLM_API_KEY` | _(empty)_ | No | Leave blank for deterministic fallback |
| `LLM_MODEL` | `gpt-4o-mini` | No | Model name when LLM key is set |
| `POLYGON_RPC_URL` | Amoy RPC | No | Polygon Amoy testnet RPC |
| `PROVENANCE_CONTRACT_ADDRESS` | zero address | No | Deployed contract address |

### `frontend/.env`

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Backend API base URL |
| `VITE_POLYGON_AMOY_RPC` | Amoy RPC | For ethers.js read-only calls |
| `VITE_CONTRACT_ADDRESS` | zero address | Provenance contract |
