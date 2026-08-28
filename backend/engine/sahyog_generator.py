"""
SAHYOG Portal & Law Enforcement Legal Notice Generator
Generates formal notices under Section 91 CrPC / Section 94 BNSS (Bharatiya Nagarik Suraksha Sanhita, 2023)
and Section 69 Information Technology Act, 2000.
"""

from typing import Dict, Any
from datetime import datetime
import json

def generate_sahyog_legal_notice(
    case_info: Dict[str, Any],
    suspect_address: str,
    vasp_attribution: Dict[str, Any],
    chain: str = "TRON"
) -> Dict[str, Any]:
    """
    Generates a formal court-admissible legal requisition notice and SAHYOG portal payload.
    """
    now = datetime.now()
    notice_date = now.strftime("%d-%b-%Y %H:%M:%S IST")
    notice_ref = f"LEA/CYBER/{now.strftime('%Y%m')}/{case_info.get('fir_number', 'FIR-402-2026').replace('/', '-')}/SEC91"

    vasp_name = vasp_attribution.get("vasp_name", "Virtual Asset Service Provider")
    vasp_id = vasp_attribution.get("vasp_id", "VASP")
    nodal_officer = vasp_attribution.get("nodal_officer", "Compliance & Nodal Officer")
    compliance_email = vasp_attribution.get("compliance_email", "compliance@vasp.com")
    sahyog_code = vasp_attribution.get("sahyog_code", "VASP-IN-001")
    hop_distance = vasp_attribution.get("hop_distance", 1)
    confidence = vasp_attribution.get("confidence_score", 95.0)
    linking_tx = vasp_attribution.get("linking_tx_hash", "0x987123...")
    amount = vasp_attribution.get("last_hop_amount", "0.00")
    token = vasp_attribution.get("token", "USDT")
    usd_value = vasp_attribution.get("usd_value", "$0.00")

    io_name = case_info.get("io_name", "Inspector Rajesh Kumar")
    io_rank = case_info.get("io_rank", "Cyber Crime Police Station")
    police_station = case_info.get("police_station", "State Cyber Crime Investigation Cell, CID")
    fir_number = case_info.get("fir_number", "Crime No. 402/2026")
    acts_sections = case_info.get("acts_sections", "Sec 66D IT Act 2000 & Sec 318(4), 316(2) BNS 2023 / Sec 420 IPC")
    district_state = case_info.get("district_state", "New Delhi, India")

    notice_text = f"""
================================================================================
OFFICE OF THE INVESTIGATING OFFICER
CYBER CRIME POLICE DIVISION | STATE POLICE / CID / I4C MHA LIAISON
GOVERNMENT OF INDIA
================================================================================
NOTICE UNDER SECTION 91 Cr.P.C. / SECTION 94 OF BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS), 2023
READ WITH SECTION 69 / 79(3)(b) OF THE INFORMATION TECHNOLOGY ACT, 2000

Notice Ref. No  : {notice_ref}
Date of Notice  : {notice_date}
SAHYOG Case Tag : SAHYOG-I4C-{case_info.get('fir_number', '402').replace('/', '')}

TO:
The Nodal Officer / Law Enforcement Liaison Officer,
{vasp_name} ({sahyog_code})
Designation : {nodal_officer}
Official Email : {compliance_email}

SUBJECT: URGENT / TIME BOUND REQUISITION FOR INFORMATION, KYC DOSSIER, TRANSACTION LOGS,
         AND IMMEDIATE FREEZING / LIEN MARKING OF CRYPTOCURRENCY ASSETS UNDER
         INVESTIGATION IN {fir_number}.

Sir / Madam,

1. Whereas the undersigned Investigating Officer is conducting an investigation in connection with the criminal offense registered vide {fir_number} registered at {police_station} under {acts_sections}.

2. During the forensic blockchain tracing conducted via the TRACEX Automated Multi-Hop Attribution Engine (I4C-MHA Blockchain Intelligence Framework), it has been conclusively established that stolen / defrauded proceeds of crime originating from Suspect Address [{suspect_address}] have been routed and deposited into your exchange infrastructure as follows:

   - Target VASP Identified  : {vasp_name} ({sahyog_code})
   - Multi-Hop Distance     : {hop_distance} Hop(s) from Suspect Origin
   - Attribution Confidence : {confidence}%
   - Linking Terminal TxHash: {linking_tx}
   - Inflow Amount / Token  : {amount} {token} (Approx. {usd_value})
   - Blockchain Network     : {chain}

3. In exercise of powers conferred under Section 91 of the Code of Criminal Procedure, 1973 (Section 94 BNSS 2023), you are hereby directed to provide the following certified records within 24 HOURS of receipt of this notice:

   [A] COMPLETE USER IDENTITY (KYC/CDD):
       - Full Legal Name, Father's Name, Date of Birth, and Registered Address.
       - Certified Copies of Identity Proofs (Aadhaar Card, PAN Card, Passport, Driving License, Voter ID).
       - Selfie Verification / Liveliness Video KYC recording with timestamp.
       - Registered Mobile Phone Number and Alternate Contact Numbers.
       - Primary and Secondary Registered Email Addresses.

   [B] FINANCIAL & BANKING REQUISITION:
       - Complete details of all linked Indian Bank Accounts (Account Number, Account Holder Name, Bank Name, Branch, IFSC Code).
       - Linked UPI IDs / VPA Handles (e.g. user@okhdfcbank, user@paytm).
       - Complete INR Deposit & Withdrawal Bank statement from account inception to date.

   [C] TECHNICAL & CYBER TELEMETRY LOGS:
       - IP Address Access Logs (including Source IPv4/IPv6, Source Port numbers, and UTC Timestamps) for login, trade, and withdrawal activities for the past 90 days.
       - Device Identifiers (IMEI, MAC Address, Device Model, OS Version, Browser User-Agent).

   [D] URGENT ASSET FREEZE / LIEN DIRECTIVE:
       - You are hereby directed to immediately FREEZE / MARK LIEN on the associated user account(s) and restrict all cryptocurrency and fiat withdrawals pursuant to Section 102 Cr.P.C. / Section 106 BNSS 2023 to prevent dissipation of crime proceeds.

4. Please note that non-compliance or undue delay in furnishing the requested information constitutes an offense punishable under Section 175 / 176 / 187 of the Indian Penal Code (IPC) / Section 223 / 224 of BNS 2023 and Section 69 of the IT Act, 2000.

Kindly acknowledge receipt and dispatch the certified electronic records via the SAHYOG Portal or reply to this official dispatch.

Investigating Officer:
Name  : {io_name}
Rank  : {io_rank}
Office: {police_station}, {district_state}
Seal / Sign: [OFFICIAL DIGITAL SIGNATURE VERIFIED]
================================================================================
"""

    sahyog_json_payload = {
        "sahyog_header": {
            "version": "2.0-I4C",
            "dispatch_ref": notice_ref,
            "timestamp": now.isoformat(),
            "originating_agency": "Indian Cyber Crime Coordination Centre (I4C) / State Cyber Police",
            "portal_module": "SAHYOG_CRYPTO_VASP_DISCLOSURE"
        },
        "case_metadata": {
            "fir_number": fir_number,
            "police_station": police_station,
            "investigating_officer": io_name,
            "rank": io_rank,
            "district": district_state,
            "legal_sections": acts_sections
        },
        "blockchain_evidence": {
            "suspect_wallet_address": suspect_address,
            "blockchain": chain,
            "target_vasp_id": vasp_id,
            "target_vasp_name": vasp_name,
            "sahyog_vasp_code": sahyog_code,
            "hop_distance": hop_distance,
            "attribution_confidence": f"{confidence}%",
            "linking_tx_hash": linking_tx,
            "amount_transferred": f"{amount} {token}",
            "fiat_estimated_usd": usd_value
        },
        "requested_actions": [
            "KYC_IDENTIFICATION",
            "BANK_UPI_REVEAL",
            "IP_ACCESS_LOGS_WITH_PORT",
            "IMMEDIATE_ASSET_FREEZE_SEC102"
        ]
    }

    return {
        "notice_ref": notice_ref,
        "notice_date": notice_date,
        "vasp_name": vasp_name,
        "sahyog_code": sahyog_code,
        "compliance_email": compliance_email,
        "notice_text": notice_text.strip(),
        "sahyog_json_payload": sahyog_json_payload
    }
