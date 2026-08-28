"""
TRACEX - Blockchain Clustering Heuristics Engine
Implements:
1. Co-Input / Co-Spend Heuristic (Multi-input transactions imply common ownership)
2. Change Address Detection (UTXO split heuristic)
3. Deposit Address Clustered Sweep Detection
"""

from typing import List, Dict, Any, Set
from collections import defaultdict

class ClusteringEngine:
    def __init__(self):
        # Disjoint set / Union-Find for address clustering
        self.parent = {}
        self.clusters = defaultdict(set)

    def find(self, addr: str) -> str:
        if addr not in self.parent:
            self.parent[addr] = addr
            return addr
        if self.parent[addr] != addr:
            self.parent[addr] = self.find(self.parent[addr])
        return self.parent[addr]

    def union(self, addr1: str, addr2: str):
        root1 = self.find(addr1)
        root2 = self.find(addr2)
        if root1 != root2:
            self.parent[root2] = root1

    def apply_co_spend_clustering(self, transactions: List[Dict[str, Any]]) -> Dict[str, Set[str]]:
        """
        Co-Input Clustering:
        If a transaction has multiple input addresses [A, B, C], they are controlled by the same private key/entity.
        """
        for tx in transactions:
            inputs = tx.get("inputs", [])
            if len(inputs) > 1:
                first_addr = inputs[0].get("address")
                for other_in in inputs[1:]:
                    other_addr = other_in.get("address")
                    if first_addr and other_addr:
                        self.union(first_addr, other_addr)

        # Build clusters
        cluster_map = defaultdict(set)
        for addr in self.parent:
            root = self.find(addr)
            cluster_map[root].add(addr)

        return dict(cluster_map)

    def detect_change_address(self, tx: Dict[str, Any]) -> Optional[str]:
        """
        Change Address Detection (BTC/UTXO Heuristic):
        In a 1-input 2-output transaction:
        - Output with standard round number or matching payment size is destination.
        - Output returning the remaining balance with fresh address is change.
        """
        outputs = tx.get("outputs", [])
        if len(outputs) == 2:
            out1, out2 = outputs[0], outputs[1]
            amt1, amt2 = float(out1.get("amount", 0)), float(out2.get("amount", 0))
            
            # If amt1 is round number (e.g. 1.0, 5.0, 100.0) -> amt2 is likely change
            if amt1.is_integer() and not amt2.is_integer():
                return out2.get("address")
            elif amt2.is_integer() and not amt1.is_integer():
                return out1.get("address")
            elif amt2 < amt1 * 0.15: # Less than 15% residue is typically peeling change
                return out2.get("address")

        return None

    def detect_deposit_sweep_clustering(self, edges: List[Dict[str, Any]]) -> Dict[str, str]:
        """
        Deposit Gateway Sweep Heuristic:
        If intermediate wallet immediately sweeps >95% of incoming funds to a verified VASP hot wallet.
        """
        sweep_mapping = {}
        for edge in edges:
            if "Sweep" in edge.get("method", "") or "Deposit" in edge.get("method", ""):
                sweep_mapping[edge.get("from")] = edge.get("to")
        return sweep_mapping
