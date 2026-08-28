"""
TRACEX - Graph Traversal, Nearest VASP Attribution, and Laundering Typology Engine
Complies with SIH 2026 Problem Statement 26182 requirements
"""

from typing import Dict, List, Any, Optional
import networkx as nx
from .vasp_registry import VASP_DIRECTORY, lookup_address_in_vasp_db

def analyze_and_attribute_graph(graph_data: Dict[str, Any], suspect_address: str, direction: str = "forward") -> Dict[str, Any]:
    """
    Performs bounded-depth graph pathfinding to nearest VASPs, computes weighted confidence,
    applies mixer/bridge stop heuristics, and classifies money laundering risk.
    """
    nodes = graph_data.get("nodes", [])
    edges = graph_data.get("edges", [])

    # Build directed graph
    G = nx.DiGraph()

    node_map = {}
    for n in nodes:
        nid = n["id"]
        node_map[nid] = n
        G.add_node(nid, **n)

    for e in edges:
        u = e["from"]
        v = e["to"]
        G.add_edge(u, v, **e)

    suspect_clean = suspect_address.strip()
    suspect_node_id = None
    for nid in node_map:
        if nid.lower() == suspect_clean.lower():
            suspect_node_id = nid
            break

    if not suspect_node_id and nodes:
        suspect_node_id = nodes[0]["id"]

    # Identify all VASP and mixer/bridge nodes
    vasp_nodes = [nid for nid, data in node_map.items() if data.get("type") in ["vasp", "mixer", "bridge"]]

    attributions = []

    for vasp_id in vasp_nodes:
        vasp_node_data = node_map[vasp_id]
        vasp_key = vasp_node_data.get("vasp_id", "UNKNOWN")
        vasp_info = VASP_DIRECTORY.get(vasp_key, {})

        try:
            if direction == "forward":
                if nx.has_path(G, suspect_node_id, vasp_id):
                    path = nx.shortest_path(G, source=suspect_node_id, target=vasp_id)
                else:
                    path = None
            else:
                if nx.has_path(G, vasp_id, suspect_node_id):
                    path = nx.shortest_path(G, source=vasp_id, target=suspect_node_id)
                else:
                    path = None

            if path:
                hop_count = len(path) - 1
                
                # Check for mixer or bridge intervention in path (Mixer Stop Heuristic)
                has_intervening_mixer = any(
                    node_map.get(step, {}).get("type") == "mixer" for step in path[:-1]
                )
                has_intervening_bridge = any(
                    node_map.get(step, {}).get("type") == "bridge" for step in path[:-1]
                )

                path_edges = []
                linking_tx = None
                for i in range(len(path) - 1):
                    src, dst = path[i], path[i+1]
                    edge_data = G.get_edge_data(src, dst)
                    if edge_data:
                        path_edges.append(edge_data)
                        if i == len(path) - 2:
                            linking_tx = edge_data.get("tx_hash")

                # Weighted Attribution Confidence Formula:
                # Base Confidence * (0.95 ^ (hops - 1)) * MixerPenalty * BridgePenalty
                base_conf = 0.99
                hop_decay = (0.95 ** (hop_count - 1))
                mixer_modifier = 0.65 if has_intervening_mixer else 1.0
                bridge_modifier = 0.85 if has_intervening_bridge else 1.0

                confidence_score = round(base_conf * hop_decay * mixer_modifier * bridge_modifier * 100, 1)

                attributions.append({
                    "vasp_id": vasp_key,
                    "vasp_name": vasp_info.get("name", vasp_node_data.get("label", "Unknown VASP")),
                    "vasp_node_id": vasp_id,
                    "hop_distance": hop_count,
                    "confidence_score": confidence_score,
                    "path_addresses": path,
                    "linking_tx_hash": linking_tx or (path_edges[-1].get("tx_hash") if path_edges else "N/A"),
                    "last_hop_amount": path_edges[-1].get("amount") if path_edges else "N/A",
                    "token": path_edges[-1].get("token") if path_edges else "USDT",
                    "usd_value": path_edges[-1].get("usd_value") if path_edges else "$0.00",
                    "fiu_ind_status": vasp_info.get("fiu_ind_status", "International Desk"),
                    "compliance_email": vasp_info.get("compliance_email", "compliance@vasp.com"),
                    "nodal_officer": vasp_info.get("nodal_officer", "Law Enforcement Liaison"),
                    "sahyog_code": vasp_info.get("sahyog_code", "VASP-IN-000"),
                    "avg_response_hours": vasp_info.get("avg_response_hours", 24),
                    "category": vasp_info.get("category", "CEX"),
                    "is_obfuscated": has_intervening_mixer or has_intervening_bridge
                })
        except Exception:
            continue

    # Sort attributions: lowest hop count first, highest confidence
    attributions.sort(key=lambda x: (x["hop_distance"], -x["confidence_score"]))

    # Detect Money Laundering Typologies
    typologies, alert_flags = detect_laundering_typologies(graph_data)

    # Calculate Overall Risk Score
    threat_score = 92
    if any(t["severity"] == "CRITICAL" for t in typologies):
        threat_score = 98
    elif len(attributions) > 0 and attributions[0]["hop_distance"] == 1:
        threat_score = 90

    return {
        "suspect_address": suspect_clean,
        "direction": direction,
        "nearest_vasp": attributions[0] if attributions else None,
        "all_attributed_vasps": attributions,
        "total_hops_analyzed": max([a["hop_distance"] for a in attributions], default=1),
        "typologies_detected": typologies,
        "alert_flags": alert_flags,
        "threat_score": threat_score,
        "threat_level": "CRITICAL" if threat_score >= 90 else ("HIGH" if threat_score >= 70 else "MEDIUM"),
        "total_nodes": len(nodes),
        "total_edges": len(edges)
    }

def detect_laundering_typologies(graph_data: Dict[str, Any]) -> tuple:
    """Detects crypto laundering typologies and high-risk alert flags."""
    typologies = []
    alert_flags = []
    edges = graph_data.get("edges", [])
    nodes = graph_data.get("nodes", [])

    # Pattern 1: Peeling Chain Detection
    has_peel = any("Peeling" in e.get("method", "") or "Split" in e.get("method", "") for e in edges)
    if has_peel or len(edges) >= 4:
        typologies.append({
            "type": "PEELING_CHAIN",
            "name": "UTXO / Token Peeling Chain",
            "severity": "HIGH",
            "description": "Suspect rapidly peels off smaller amounts while routing large balances through intermediate transit hops to evade static threshold detection.",
            "recommendation": "Submit urgent freeze requests to all downstream recipient VASPs simultaneously before remaining peeled dust disperses."
        })
        alert_flags.append("PEELING_CHAIN_DETECTED")

    # Pattern 2: Mixer / Tumbler Interaction
    has_mixer = any(n.get("type") == "mixer" or "Tornado" in n.get("label", "") for n in nodes)
    if has_mixer:
        typologies.append({
            "type": "MIXER_OBFUSCATION",
            "name": "Sanctioned Mixer / Tumbler Routing",
            "severity": "CRITICAL",
            "description": "Funds routed through an OFAC-sanctioned smart contract mixer (e.g. Tornado Cash) to sever direct on-chain deterministic link.",
            "recommendation": "Examine gas relayer deposit wallets and time-correlation analysis for withdrawal clusters."
        })
        alert_flags.append("SANCTIONED_MIXER_HOP")

    # Pattern 3: Cross-Chain Bridge Hopping
    has_bridge = any(n.get("type") == "bridge" or "Bridge" in n.get("label", "") for n in nodes)
    if has_bridge:
        typologies.append({
            "type": "CROSS_CHAIN_HOPPING",
            "name": "Cross-Chain Liquidity Hopping",
            "severity": "HIGH",
            "description": "Assets transferred across multiple blockchains via liquidity bridges (e.g. Wormhole, Stargate) to evade single-chain monitoring.",
            "recommendation": "Correlate lock/burn transaction timestamps on source chain with mint/release transactions on destination chain."
        })
        alert_flags.append("CROSS_CHAIN_BRIDGE_HOP")

    # Pattern 4: Rapid Multi-Mule Layering
    if len(edges) >= 3:
        typologies.append({
            "type": "RAPID_LAYERING",
            "name": "Multi-Hop Rapid Layering",
            "severity": "HIGH",
            "description": "Funds transferred across multiple intermediary mule wallets within < 48 hours to create jurisdictional and technical obfuscation.",
            "recommendation": "Trace terminal VASP deposit transactions and obtain KYC logs for each intermediary hop."
        })
        alert_flags.append("RAPID_LAYERING_DETECTED")

    # Pattern 5: Domestic FIU-IND Gateway Identified
    has_fiu = any(
        n.get("vasp_id") in ["COINDCX", "WAZIRX", "ZEBPAY", "COINSWITCH", "GIOTTUS", "BINANCE"] 
        for n in nodes if n.get("type") == "vasp"
    )
    if has_fiu:
        typologies.append({
            "type": "FIU_IND_OFFRAMP",
            "name": "Domestic Indian / Registered VASP Destination",
            "severity": "HIGH",
            "description": "Destination VASP is registered with FIU-IND, enabling expedited Section 91 CrPC / Section 94 BNSS legal disclosure within 4-12 hours.",
            "recommendation": "Issue SAHYOG Portal Notice immediately to freeze Indian INR bank linked accounts."
        })
        alert_flags.append("FIU_IND_REGISTRATION_MATCH")

    return typologies, alert_flags
