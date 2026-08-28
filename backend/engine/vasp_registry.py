"""
TRACEX - Curated Exchange and Protocol Registry
"""

VASP_DIRECTORY = {
    "BINANCE": {
        "id": "BINANCE",
        "name": "Binance Global",
        "jurisdiction": "Global / International",
        "fiu_ind_status": "FIU-IND Registered",
        "compliance_email": "case-progress@binance.com",
        "nodal_officer": "Law Enforcement Liaison Desk",
        "sahyog_code": "VASP-IN-BIN-001",
        "subpoena_portal": "https://www.binance.com/en/support/law-enforcement",
        "avg_response_hours": 12,
        "supported_chains": ["BTC", "ETH", "TRON", "SOL", "MATIC", "BSC"],
        "category": "CEX"
    },
    "COINDCX": {
        "id": "COINDCX",
        "name": "CoinDCX India",
        "jurisdiction": "India (Mumbai / Bengaluru)",
        "fiu_ind_status": "FIU-IND Compliant (Reg # 004)",
        "compliance_email": "compliance@coindcx.com",
        "nodal_officer": "Chief Compliance Officer",
        "sahyog_code": "VASP-IN-CDX-002",
        "subpoena_portal": "https://coindcx.com/law-enforcement",
        "avg_response_hours": 4,
        "supported_chains": ["BTC", "ETH", "TRON", "SOL", "MATIC", "BSC"],
        "category": "Indian CEX"
    },
    "WAZIRX": {
        "id": "WAZIRX",
        "name": "WazirX India",
        "jurisdiction": "India (Mumbai)",
        "fiu_ind_status": "FIU-IND Compliant",
        "compliance_email": "nodal@wazirx.com",
        "nodal_officer": "Legal Compliance Officer",
        "sahyog_code": "VASP-IN-WZX-003",
        "subpoena_portal": "https://wazirx.com/law-enforcement-request",
        "avg_response_hours": 6,
        "supported_chains": ["BTC", "ETH", "TRON", "MATIC", "BSC"],
        "category": "Indian CEX"
    },
    "ZEBPAY": {
        "id": "ZEBPAY",
        "name": "ZebPay India",
        "jurisdiction": "India (Ahmedabad)",
        "fiu_ind_status": "FIU-IND Compliant",
        "compliance_email": "lawenforcement@zebpay.com",
        "nodal_officer": "Grievance Nodal Officer",
        "sahyog_code": "VASP-IN-ZEB-004",
        "subpoena_portal": "https://zebpay.com",
        "avg_response_hours": 6,
        "supported_chains": ["BTC", "ETH", "TRON", "MATIC"],
        "category": "Indian CEX"
    },
    "BYBIT": {
        "id": "BYBIT",
        "name": "Bybit Exchange",
        "jurisdiction": "Dubai, UAE",
        "fiu_ind_status": "Global Notice Required",
        "compliance_email": "compliance@bybit.com",
        "nodal_officer": "Global LEA Desk",
        "sahyog_code": "VASP-INTL-BYB-008",
        "subpoena_portal": "https://bybit.com",
        "avg_response_hours": 24,
        "supported_chains": ["BTC", "ETH", "TRON", "SOL", "MATIC", "BSC"],
        "category": "CEX"
    },
    "OKX": {
        "id": "OKX",
        "name": "OKX Exchange",
        "jurisdiction": "Seychelles",
        "fiu_ind_status": "Global Notice Required",
        "compliance_email": "lawenforcement@okx.com",
        "nodal_officer": "Legal Enforcement",
        "sahyog_code": "VASP-INTL-OKX-009",
        "subpoena_portal": "https://okx.com",
        "avg_response_hours": 18,
        "supported_chains": ["BTC", "ETH", "TRON", "SOL", "MATIC", "BSC"],
        "category": "CEX"
    },
    "TORNADO_CASH": {
        "id": "TORNADO_CASH",
        "name": "Tornado Cash Pool",
        "jurisdiction": "Decentralized Smart Contract",
        "fiu_ind_status": "High Risk Obfuscation Protocol",
        "compliance_email": "N/A",
        "nodal_officer": "None (Autonomous Smart Contract)",
        "sahyog_code": "OBFUSCATION-POOL-001",
        "subpoena_portal": "N/A",
        "avg_response_hours": 0,
        "supported_chains": ["ETH", "BSC", "MATIC"],
        "category": "Mixer / Tumbler"
    },
    "WORMHOLE_BRIDGE": {
        "id": "WORMHOLE_BRIDGE",
        "name": "Wormhole Bridge Protocol",
        "jurisdiction": "Cross-Chain Liquidity Router",
        "fiu_ind_status": "DeFi Protocol / Cross-Chain Router",
        "compliance_email": "security@wormhole.foundation",
        "nodal_officer": "Protocol Security Team",
        "sahyog_code": "DEFI-BRIDGE-001",
        "subpoena_portal": "https://wormhole.com",
        "avg_response_hours": 0,
        "supported_chains": ["ETH", "SOL", "MATIC", "BSC"],
        "category": "Cross-Chain Bridge"
    }
}

KNOWN_CLUSTERS = {
    "tdx2y3zqbinancehotwallet9918239128391": {
        "vasp_id": "BINANCE",
        "label": "Binance: Hot Wallet 1 (Tron)",
        "type": "Hot Wallet",
        "chain": "TRON"
    },
    "tc19coindcxdepositgateway881239129": {
        "vasp_id": "COINDCX",
        "label": "CoinDCX: Settlement Gateway (Tron)",
        "type": "Deposit Gateway",
        "chain": "TRON"
    },
    "tw99wazirxhotwalletofficial8817263": {
        "vasp_id": "WAZIRX",
        "label": "WazirX: Main Hot Wallet (Tron)",
        "type": "Hot Wallet",
        "chain": "TRON"
    },
    "tbybitusdtcollector9982736152431": {
        "vasp_id": "BYBIT",
        "label": "Bybit: Hot Wallet 2 (Tron)",
        "type": "Hot Wallet",
        "chain": "TRON"
    },
    "0x28c6c06298d514db089934071355e5743bf21d60": {
        "vasp_id": "BINANCE",
        "label": "Binance 14 (Ethereum)",
        "type": "Hot Wallet",
        "chain": "ETH"
    },
    "0x70faa28a6b8d6829a4b1e649d26ec9a2a39ba413": {
        "vasp_id": "COINDCX",
        "label": "CoinDCX Hot Wallet (Ethereum)",
        "type": "Hot Wallet",
        "chain": "ETH"
    },
    "0x08390369fc43e0b804f66e307c0851f88e80628b": {
        "vasp_id": "TORNADO_CASH",
        "label": "Tornado.Cash: 100 ETH Pool",
        "type": "Mixer Pool Contract",
        "chain": "ETH"
    },
    "0x3ee18b2214aff97000d974cf647e7c347e8fa585": {
        "vasp_id": "WORMHOLE_BRIDGE",
        "label": "Wormhole Core Bridge Portal",
        "type": "Cross-Chain Bridge",
        "chain": "ETH"
    }
}

def lookup_address_in_vasp_db(address: str):
    addr_clean = address.lower().strip()
    if addr_clean in KNOWN_CLUSTERS:
        info = KNOWN_CLUSTERS[addr_clean]
        meta = VASP_DIRECTORY.get(info["vasp_id"], {})
        return {**info, "vasp_details": meta}
    return None

def search_vasp_directory(query: str = ""):
    q = query.lower().strip()
    res = []
    for vid, data in VASP_DIRECTORY.items():
        if (not q or q in vid.lower() or q in data["name"].lower() or q in data["jurisdiction"].lower()):
            res.append(data)
    return res
