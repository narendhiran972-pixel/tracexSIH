"""
TRACEX - Unified Blockchain Forensics Data Schema
Compliant with SIH 2026 Problem Statement 26182 Data Specification
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class AddressAmount(BaseModel):
    address: str
    amount: float
    token: str = "NATIVE"
    usd_value: Optional[float] = None

class UnifiedTransaction(BaseModel):
    tx_hash: str
    chain: str
    block_height: Optional[int] = None
    timestamp: str
    inputs: List[AddressAmount] = []
    outputs: List[AddressAmount] = []
    total_amount: float
    token: str = "USDT"
    usd_value: float = 0.0
    method: str = "Transfer"
    hop: int = 1

class ClusterNode(BaseModel):
    id: str
    label: str
    type: str  # 'suspect', 'intermediate', 'cluster', 'vasp', 'mixer', 'bridge'
    chain: str
    balance: str
    risk_score: int
    risk_level: str  # 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'
    tags: List[str] = []
    first_seen: Optional[str] = None
    last_seen: Optional[str] = None
    vasp_id: Optional[str] = None
    co_spend_addresses: List[str] = []

class CaseMetadata(BaseModel):
    case_id: str
    fir_number: str = "Crime No. 402/2026"
    police_station: str = "Cyber Crime Police Station, CID"
    io_name: str = "Inspector Rajesh Kumar"
    io_rank: str = "Investigating Officer / Inspector"
    district_state: str = "New Delhi, India"
    acts_sections: str = "Sec 66D IT Act 2000 & Sec 318(4), 316(2) BNS 2023 / Sec 420 IPC"
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    suspect_address: str
    chain: str = "TRON"
    status: str = "UNDER_INVESTIGATION"

class SahyogDispatchRequest(BaseModel):
    case_id: str
    fir_number: str
    police_station: str
    io_name: str
    suspect_address: str
    target_vasp_id: str
    target_vasp_name: str
    sahyog_code: str
    linking_tx_hash: str
    amount: str
    action_type: str = "FREEZE_AND_DISCLOSURE" # 'FREEZE_AND_DISCLOSURE', 'KYC_ONLY', 'TRANSACTION_REVEAL'
    urgency: str = "HIGH_PRIORITY_24H"

class SahyogDispatchResponse(BaseModel):
    dispatch_id: str
    sahyog_reference_no: str
    timestamp: str
    status: str # 'DISPATCHED_TO_VASP', 'FREEZE_ORDER_PLACED', 'ACKNOWLEDGED'
    target_vasp: str
    sahyog_portal_gateway: str
    fiu_ind_acknowledgement: str
    estimated_sla_hours: int
    freeze_directive: str
