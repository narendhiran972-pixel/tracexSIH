# TRACEX Startup Script
Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host "    TRACEX: Automated Unknown Wallet Attribution to Nearest VASPs" -ForegroundColor Cyan
Write-Host "    Ministry of Home Affairs - Indian Cyber Crime Coordination Centre (I4C)" -ForegroundColor Yellow
Write-Host "    Problem Statement ID: 26182 | Smart India Hackathon 2026" -ForegroundColor Green
Write-Host "===============================================================================" -ForegroundColor Cyan

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "`n[1/2] Launching Backend Server on http://127.0.0.1:8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

Write-Host "[2/2] Launching Frontend UI on http://localhost:5173..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm.cmd run dev"

Write-Host "`nTRACEX launched successfully!" -ForegroundColor Green
Write-Host "Open your browser at: http://localhost:5173" -ForegroundColor Yellow
