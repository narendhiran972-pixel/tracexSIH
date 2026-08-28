@echo off
TITLE TRACEX - Automated Blockchain Intelligence & Nearest VASP Attribution Platform
echo ===============================================================================
echo     TRACEX: Automated Unknown Wallet Attribution to Nearest VASPs
echo     Ministry of Home Affairs - Indian Cyber Crime Coordination Centre (I4C)
echo     Problem Statement ID: 26182 | Smart India Hackathon 2026
echo ===============================================================================
echo.

echo [1/2] Launching Forensic Backend Server (FastAPI on Port 8000)...
start "TRACEX Backend (Port 8000)" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Launching Forensic Frontend UI (Vite on Port 5173)...
start "TRACEX Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

echo.
echo ===============================================================================
echo   TRACEX is starting up!
echo   Frontend Dashboard: http://localhost:5173
echo   Backend API & Docs: http://localhost:8000/docs
echo ===============================================================================
echo.
pause
