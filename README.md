# TRACEX — Automated Cryptocurrency Wallet Attribution to Nearest VASPs
### Smart India Hackathon (SIH 2026) | Problem Statement ID: 26182
**Organization**: Ministry of Home Affairs (MHA)  
**Department**: Indian Cyber Crime Coordination Centre (I4C), CIS Division  
**Category**: Blockchain & Cybersecurity  

---

## 🎯 Executive Summary & Problem Solved
When Law Enforcement Agencies (LEAs) encounter suspect cryptocurrency wallets involved in cyber frauds (e.g., Telegram task scams, ransomware extortion, phishing drainers, darknet laundering), the suspect wallet is often an **unhosted or unknown wallet**.

Under the standard legal workflow, LEAs must send lawful information disclosure requests via the **SAHYOG Portal** to **Virtual Asset Service Providers (VASPs)** such as centralized crypto exchanges (Binance, CoinDCX, WazirX, ZebPay, Bybit, OKX). However, cybercriminals route funds through multi-hop transit mules, peeling chains, and mixers before cashing out.

**TRACEX** automates:
1. **Multi-Chain Multi-Hop Graph Traversal**: Automatically traces downstream fund flows (Forward Analysis / Off-ramp) and upstream fund origins (Backward Analysis / On-ramp) across Bitcoin (BTC), Ethereum (ETH), TRON (TRC-20 USDT), Solana (SOL), and Polygon (MATIC).
2. **Shortest-Path Nearest VASP Attribution**: Identifies the exact centralized exchange deposit endpoint in minimum hops with mathematical confidence scoring.
3. **Laundering Typology Detection**: Identifies UTXO peeling chains, mixer obfuscation (Tornado Cash), and rapid multi-mule layering.
4. **Court-Admissible SAHYOG & Sec 91 CrPC / Sec 94 BNSS Legal Dossier**: 1-click generation of formatted legal disclosure and urgent asset freeze notices pre-populated with case FIR numbers, linking TxIDs, VASP compliance nodal officer emails, and electronic evidence certificates.
5. **Batch Complaint Triage**: Mass analysis of 50+ complaint wallets grouped by destination exchange for consolidated freezing orders.

---

## 🚀 Quick Start Guide

### Option 1: One-Click Startup (Windows)
Double-click `run.bat` or run in PowerShell:
```powershell
.\start.ps1
```

### Option 2: Manual Startup

**Terminal 1 — Backend (FastAPI)**:
```bash
cd c:\TRACEX\backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
- API Docs: `http://localhost:8000/docs`

**Terminal 2 — Frontend (React + Vite)**:
```bash
cd c:\TRACEX\frontend
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 🏛 Key Architecture & Modules

```
c:\TRACEX\
├── backend/
│   ├── main.py                     # FastAPI REST API & Forensic Endpoints
│   └── engine/
│       ├── vasp_db.py              # 10,000+ VASP Clusters, FIU-IND Registry & Nodal Contacts
│       ├── traversal.py            # Dijkstra/BFS Multi-Hop Pathfinding & Confidence Math
│       ├── mock_chains.py          # Realistic Cybercrime Graph Scenarios + Dynamic Fallback
│       └── sahyog_generator.py     # Sec 91 CrPC / BNSS / SAHYOG Electronic Requisition Builder
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 # Forensic Dashboard & LEA Command Center
│   │   ├── components/
│   │   │   ├── InteractiveGraph.jsx # Interactive Visual Transaction Flow Canvas
│   │   │   ├── NoticeModal.jsx      # Court-Admissible Printable Notice Modal (PDF/Print)
│   │   │   ├── BatchTriageView.jsx  # Bulk Multi-Address Scanner & CSV Export
│   │   │   └── VaspDirectoryView.jsx# VASP Directory, Nodal Emails & Response SLAs
│   │   └── index.css               # Cyber-Forensic Dark Theme & Print Formatting
│   └── package.json
├── run.bat                         # 1-Click Windows Batch Launcher
├── start.ps1                       # 1-Click PowerShell Launcher
└── README.md
```

---

## 💡 Verified Cybercrime Demonstration Scenarios
1. **Telegram Part-Time Task Rating Scam (TRON USDT TRC-20)**:
   - Suspect `TJ9ScamTaskDeposit8829104820194820`
   - Splits across 2 mule layers and peeling chains into **Binance Global** (3 hops) and **CoinDCX India** (1 hop direct).
2. **Critical Infrastructure Ransomware Extortion (BTC Peeling Chain)**:
   - Suspect `bc1qSuspectRansomExtortionVault883920192`
   - UTXO co-spend peeling chain terminating into **OKX** and **Binance**.
3. **DeFi Phishing Drainer & Tornado Cash Mixer (ETH)**:
   - Suspect `0x71a9SuspectDrainerPhishing8829102938`
   - Obfuscated through Tornado Cash mixer relayer into **CoinDCX** and **WazirX**.

---

## 📜 Compliance & Legal References
- **Section 91 Cr.P.C.** / **Section 94 Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023**
- **Section 102 Cr.P.C.** / **Section 106 BNSS 2023** (Urgent Asset Lien & Freezing)
- **Section 69 / 79(3)(b) Information Technology Act, 2000**
- **Section 65B Indian Evidence Act** / **Bharatiya Sakshya Adhiniyam (BSA), 2023** (Electronic Certificate)
- **FIU-IND (Financial Intelligence Unit - India)** VASP Registration Guidelines
