"""
TRACEX - Automated Blockchain Intelligence & Nearest VASP Attribution API
Problem Statement 26182 | Ministry of Home Affairs | Indian Cyber Crime Coordination Centre (I4C)
"""

import os
import sys

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

from engine.vasp_registry import VASP_DIRECTORY, search_vasp_directory, lookup_address_in_vasp_db
from engine.mock_chains import SCENARIOS, get_scenario_by_id, generate_dynamic_attributed_graph
from engine.traversal import analyze_and_attribute_graph
from engine.sahyog_generator import generate_sahyog_legal_notice
from engine.sahyog_portal import dispatch_to_sahyog, get_sahyog_ledger

app = FastAPI(
    title="TRACEX - Blockchain Intelligence & Nearest VASP Attribution Platform",
    description="SIH 2026 Problem Statement 26182 | Ministry of Home Affairs / I4C CIS Division",
    version="2.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TraceRequest(BaseModel):
    address: str = Field(..., description="Suspect cryptocurrency wallet address")
    chain: str = Field("TRON", description="Blockchain network (TRON, BTC, ETH, SOL, MATIC, BSC)")
    direction: str = Field("forward", description="Trace direction ('forward' for off-ramp, 'backward' for origin/gas)")
    max_depth: int = Field(3, description="Maximum graph exploration depth (hops 1-5)")
    scenario_id: Optional[str] = Field(None, description="Optional core SIH scenario ID")

class NoticeRequest(BaseModel):
    fir_number: str = "Crime No. 402/2026"
    police_station: str = "Cyber Crime Police Station, CID"
    io_name: str = "Inspector Rajesh Kumar"
    io_rank: str = "Investigating Officer / Inspector"
    district_state: str = "New Delhi, India"
    acts_sections: str = "Sec 66D IT Act & Sec 318(4) BNS 2023"
    suspect_address: str
    vasp_attribution: Dict[str, Any]
    chain: str = "TRON"

class SahyogDispatchRequest(BaseModel):
    fir_number: str = "Crime No. 402/2026"
    police_station: str = "Cyber Crime Police Station, CID"
    io_name: str = "Inspector Rajesh Kumar"
    suspect_address: str
    vasp_attribution: Dict[str, Any]
    action_type: str = "URGENT_FREEZE_AND_KYC"

class BatchRequest(BaseModel):
    addresses: List[str]
    chain: str = "TRON"
    direction: str = "forward"

@app.get("/api/health")
def health_check():
    return {
        "status": "ONLINE",
        "service": "TRACEX Forensic Backend",
        "i4c_compliance": "SIH-26182-MHA",
        "supported_chains": ["TRON", "BTC", "ETH", "SOL", "MATIC", "BSC"],
        "vasp_cluster_count": len(VASP_DIRECTORY),
        "sahyog_gateway_status": "ACTIVE"
    }

@app.get("/api/scenarios")
def list_scenarios():
    return [
        {
            "id": "DIRECT_DEPOSIT",
            "title": "Scenario 1: Direct Off-Ramp Deposit to VASP (CoinDCX / Binance)",
            "chain": "TRON",
            "suspect_address": "TDirectScamOfframp8829104820194820",
            "description": "Direct deposit of victim scam proceeds straight into Indian & Global centralized exchange hot wallets (1 hop).",
            "severity": "CRITICAL",
            "target_vasps": ["CoinDCX India", "Binance Global"]
        },
        {
            "id": "VIA_MIXER",
            "title": "Scenario 2: Sanctioned Mixer Obfuscation (Tornado Cash -> Relayer -> CEX)",
            "chain": "ETH",
            "suspect_address": "0x71a9SuspectDrainerPhishing8829102938",
            "description": "Phishing drainer laundering through Tornado Cash mixer relayer into CoinDCX & WazirX with mixer-stop penalty.",
            "severity": "CRITICAL",
            "target_vasps": ["Tornado Cash (Mixer)", "CoinDCX India", "WazirX India"]
        },
        {
            "id": "VIA_BRIDGE",
            "title": "Scenario 3: Cross-Chain DeFi Bridge Hopping (Wormhole Protocol -> CEX)",
            "chain": "ETH",
            "suspect_address": "0xDeFiLaunderSuspectVault883920192",
            "description": "Funds jumped across blockchains via Wormhole bridge liquidity router terminating into Binance.",
            "severity": "HIGH",
            "target_vasps": ["Wormhole Core Bridge", "Binance Global"]
        },
        {
            "id": "LAUNDERING_TYPOLOGY",
            "title": "Scenario 4: Pig-Butchering / Telegram Task Scam Peeling Chain",
            "chain": "TRON",
            "suspect_address": "TJ9ScamTaskDeposit8829104820194820",
            "description": "Multi-hop layering across 2 mule wallets and peeling splits into CoinDCX, Binance, and Bybit.",
            "severity": "CRITICAL",
            "target_vasps": ["CoinDCX India", "Binance Global", "Bybit"]
        }
    ]

@app.post("/api/trace")
def trace_address(req: TraceRequest):
    addr = req.address.strip()
    if not addr:
        raise HTTPException(status_code=400, detail="Address is required")

    if req.scenario_id and req.scenario_id in SCENARIOS:
        graph_data = SCENARIOS[req.scenario_id]
        addr = graph_data["suspect_address"]
    else:
        graph_data = generate_dynamic_attributed_graph(
            address=addr,
            chain=req.chain,
            max_depth=req.max_depth,
            direction=req.direction
        )

    analysis_result = analyze_and_attribute_graph(
        graph_data=graph_data,
        suspect_address=addr,
        direction=req.direction
    )

    return {
        "graph": graph_data,
        "analysis": analysis_result,
        "meta": {
            "query_address": addr,
            "chain": req.chain,
            "direction": req.direction,
            "max_depth": req.max_depth
        }
    }

@app.get("/api/vasp/directory")
def get_vasp_directory(q: str = Query("", description="Search term for VASP")):
    return search_vasp_directory(q)

@app.post("/api/notice/generate")
def create_notice(req: NoticeRequest):
    case_info = {
        "fir_number": req.fir_number,
        "police_station": req.police_station,
        "io_name": req.io_name,
        "io_rank": req.io_rank,
        "district_state": req.district_state,
        "acts_sections": req.acts_sections
    }
    notice_data = generate_sahyog_legal_notice(
        case_info=case_info,
        suspect_address=req.suspect_address,
        vasp_attribution=req.vasp_attribution,
        chain=req.chain
    )
    return notice_data

@app.post("/api/sahyog/dispatch")
def dispatch_sahyog_notice(req: SahyogDispatchRequest):
    record = dispatch_to_sahyog(
        fir_number=req.fir_number,
        police_station=req.police_station,
        io_name=req.io_name,
        suspect_address=req.suspect_address,
        vasp_attribution=req.vasp_attribution,
        action_type=req.action_type
    )
    return record

@app.get("/api/sahyog/ledger")
def get_sahyog_queue():
    return get_sahyog_ledger()

@app.post("/api/batch/triage")
def batch_triage(req: BatchRequest):
    results = []
    vasp_summary = {}

    for addr in req.addresses[:50]:
        clean = addr.strip()
        if not clean:
            continue
        graph = generate_dynamic_attributed_graph(clean, req.chain, max_depth=3, direction=req.direction)
        analysis = analyze_and_attribute_graph(graph, clean, direction=req.direction)
        
        nearest = analysis.get("nearest_vasp")
        vasp_name = nearest.get("vasp_name", "Unknown VASP") if nearest else "Unattributed"

        vasp_summary[vasp_name] = vasp_summary.get(vasp_name, 0) + 1

        results.append({
            "address": clean,
            "nearest_vasp": nearest,
            "threat_score": analysis.get("threat_score", 90),
            "threat_level": analysis.get("threat_level", "HIGH"),
            "hop_distance": nearest.get("hop_distance", 1) if nearest else 0,
            "confidence": nearest.get("confidence_score", 0) if nearest else 0,
            "linking_tx": nearest.get("linking_tx_hash", "N/A") if nearest else "N/A"
        })

    return {
        "total_analyzed": len(results),
        "vasp_distribution": vasp_summary,
        "records": results
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
