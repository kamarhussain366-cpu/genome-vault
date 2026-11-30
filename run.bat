@echo off
REM ═══════════════════════════════════════════════════════════════════
REM  Genome Vault — Windows Quick-Start
REM  Starts FastAPI backend (port 8000) and Vite frontend (port 5173)
REM  Usage:  Double-click run.bat  OR  run from PowerShell / CMD
REM ═══════════════════════════════════════════════════════════════════

title Genome Vault Launcher

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║          Genome Vault Launcher           ║
echo  ║   Biomedical Research + Web3 Provenance  ║
echo  ╚══════════════════════════════════════════╝
echo.

REM ── Locate script directory (project root) ──────────────────────
SET ROOT=%~dp0
SET BACKEND=%ROOT%backend
SET FRONTEND=%ROOT%frontend

REM ── 1. Check Python venv exists ─────────────────────────────────
IF NOT EXIST "%BACKEND%\venv\Scripts\python.exe" (
    echo [ERROR] Backend venv not found.
    echo         Run this first:
    echo           cd backend
    echo           python -m venv venv
    echo           venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)

REM ── 2. Check Node / npm ─────────────────────────────────────────
WHERE npm >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm not found in PATH. Install Node.js ^>= 18 from nodejs.org
    pause
    exit /b 1
)

REM ── 3. Check frontend .env ──────────────────────────────────────
IF NOT EXIST "%FRONTEND%\.env" (
    echo [INFO] Creating frontend\.env from defaults …
    echo VITE_API_BASE_URL=http://localhost:8000/api > "%FRONTEND%\.env"
    echo VITE_POLYGON_AMOY_RPC=https://rpc-amoy.polygon.technology/ >> "%FRONTEND%\.env"
    echo VITE_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000 >> "%FRONTEND%\.env"
)

REM ── 4. Start FastAPI backend in a new window ─────────────────────
echo [1/2] Starting FastAPI backend on http://localhost:8000 …
start "Genome Vault — Backend" cmd /k "cd /d "%BACKEND%" && venv\Scripts\uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

REM ── 5. Wait 3 s for backend to initialise ───────────────────────
timeout /t 3 /nobreak >nul

REM ── 6. Start Vite dev server in a new window ────────────────────
echo [2/2] Starting Vite frontend on http://localhost:5173 …
start "Genome Vault — Frontend" cmd /k "cd /d "%FRONTEND%" && npm run dev"

echo.
echo  ✅  Both servers are starting in separate windows.
echo.
echo      Backend :  http://localhost:8000/docs
echo      Frontend:  http://localhost:5173
echo.
echo  Press any key to close this launcher window …
pause >nul
