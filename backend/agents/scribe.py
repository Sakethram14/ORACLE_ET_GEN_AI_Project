"""
Scribe Agent — Narrative audit trail generation + ChromaDB memory.

Subscribes to ALL events. For each, generates an English prose paragraph
describing what happened, who did what, and current state. Upserts into
ChromaDB with embeddings and metadata (timestamp, outcome, process_id).
"""

import asyncio
import json
import os
import time
import math
from typing import Callable, Dict, List, Optional

from redis_utils import state

# Try to import ChromaDB
try:
    import chromadb
    HAS_CHROMADB = True
except ImportError:
    HAS_CHROMADB = False

# Try to import Anthropic
try:
    import anthropic
    HAS_ANTHROPIC = True
except ImportError:
    HAS_ANTHROPIC = False


NARRATIVE_SYSTEM_PROMPT = """You are the Scribe agent of ORACLE, an enterprise audit system.
Generate a single English prose paragraph (4-6 sentences) describing this event.
Use precise timestamps (IST), metric values with units, agent names, and process IDs.
Write in past tense, professional tone. Include the adaptive baseline values when relevant.

Format example:
"At 14:32:07 IST, the Sentinel agent detected a 3.1σ deviation in vendor_latency for PO-2847 (Rajesh Kumar, Procurement). The deviation was sustained over 12 consecutive ticks, exceeding the adaptive threshold of μ=2,340ms ± σ=180ms. Cross-referencing 3 similar incidents from memory, the Oracle agent assessed the most probable cause as upstream ERP timeout. The Conservative healing path was approved by Ananya Singh at 14:32:51, reducing projected SLA breach probability from 87% to 14% at a cost of ₹0 additional budget."

Write ONLY the paragraph, no headers or labels."""


# Hardcoded narrative fallbacks for demo reliability
FALLBACK_NARRATIVES = {
    "ANOMALY_DETECTED": (
        "At {time} IST, the Sentinel agent detected a {z_score}σ deviation in "
        "{metric} for {process_id} ({requester}, Procurement). The deviation was "
        "sustained over {consecutive} consecutive ticks, exceeding the adaptive threshold "
        "of μ={mean} ± σ={std}. The anomaly score triggered automatic escalation to the "
        "Oracle agent for counterfactual analysis. Current SLA breach probability was "
        "assessed at {sla_prob}%."
    ),
    "COUNTERFACTUAL_GENERATED": (
        "At {time} IST, the Oracle agent completed counterfactual simulation for "
        "{process_id}, generating three parallel resolution paths. The Conservative path "
        "(vendor rerouting) projects a {conservative_reduction}% SLA risk reduction at ₹0 cost. "
        "The Moderate path (manager escalation) projects {moderate_reduction}% reduction at "
        "₹1,200. The Aggressive path (emergency vendor engagement) projects "
        "{aggressive_reduction}% reduction at ₹8,500. Paths are now awaiting human approval."
    ),
    "HUMAN_APPROVED": (
        "At {time} IST, {approver} approved the {label} healing path for {process_id}. "
        "The approved action — {action} — is projected to reduce SLA breach probability "
        "from {original_sla}% to {new_sla}% with a cost impact of ₹{cost}. The Executor "
        "agent has been dispatched to implement the resolution. Estimated time to resolution: "
        "{eta} minutes."
    ),
    "RESOLUTION_COMPLETE": (
        "At {time} IST, the Executor agent successfully completed the {tool} resolution "
        "for {process_id}. {details} SLA breach probability has been reduced from "
        "{original_sla}% to {new_sla}%, representing a {reduction}-point improvement. "
        "The incident has been archived in the memory store with outcome classification "
        "'success' for future pattern matching. Total resolution time: {resolution_time} seconds."
    ),
}


# Pre-seeded past incidents for memory graph
SEED_INCIDENTS = [
    {
        "id": "INC-2024-001",
        "summary": "Vendor latency spike in Q3 procurement cycle, resolved via backup vendor rerouting",
        "timestamp": time.time() - 86400 * 7,  # 7 days ago
        "outcome": "success",
        "process_id": "PO-2712",
        "resolution": "reroute_vendor",
        "z_score": 2.8,
        "metric": "vendor_latency_ms",
    },
    {
        "id": "INC-2024-002",
        "summary": "Approval time drift during month-end processing, escalated to department head",
        "timestamp": time.time() - 86400 * 14,  # 14 days ago
        "outcome": "success",
        "process_id": "PO-2691",
        "resolution": "escalate_manager",
        "z_score": 3.2,
        "metric": "approval_time_hrs",
    },
    {
        "id": "INC-2024-003",
        "summary": "Budget burn rate anomaly during vendor onboarding, window extended",
        "timestamp": time.time() - 86400 * 21,  # 21 days ago
        "outcome": "partial",
        "process_id": "PO-2583",
        "resolution": "extend_window",
        "z_score": 2.6,
        "metric": "budget_burn_rate",
    },
    {
        "id": "INC-2024-004",
        "summary": "Multi-metric anomaly in procurement pipeline, resolved via composite strategy",
        "timestamp": time.time() - 86400 * 3,  # 3 days ago
        "outcome": "success",
        "process_id": "PO-2801",
        "resolution": "reroute_vendor",
        "z_score": 3.5,
        "metric": "vendor_latency_ms",
    },
    {
        "id": "INC-2024-005",
        "summary": "False positive detection during system maintenance window, auto-dismissed",
        "timestamp": time.time() - 86400 * 30,  # 30 days ago
        "outcome": "false_positive",
        "process_id": "PO-2450",
        "resolution": "none",
        "z_score": 2.5,
        "metric": "vendor_latency_ms",
    },
]


class ScribeAgent:
    def __init__(self, broadcast_fn: Callable = None):
        self.broadcast = broadcast_fn
        self.client = None
        self.collection = None
        self.audit_entries: List[dict] = []
        self.incidents: List[dict] = list(SEED_INCIDENTS)

        if HAS_ANTHROPIC and os.getenv("ANTHROPIC_API_KEY"):
            self.client = anthropic.Anthropic()

        # Initialize ChromaDB
        if HAS_CHROMADB:
            try:
                chroma_client = chromadb.Client()
                self.collection = chroma_client.get_or_create_collection(
                    name="oracle_incidents",
                    metadata={"hnsw:space": "cosine"},
                )
                # Seed with past incidents
                self._seed_memory()
            except Exception as e:
                print(f"ChromaDB init error: {e}")

    def _seed_memory(self):
        """Seed ChromaDB with past incidents."""
        if not self.collection:
            return
        try:
            for inc in SEED_INCIDENTS:
                self.collection.upsert(
                    ids=[inc["id"]],
                    documents=[inc["summary"]],
                    metadatas=[{
                        "timestamp": str(inc["timestamp"]),
                        "outcome": inc["outcome"],
                        "process_id": inc["process_id"],
                        "resolution": inc["resolution"],
                        "z_score": str(inc["z_score"]),
                        "metric": inc["metric"],
                    }],
                )
        except Exception as e:
            print(f"Seed memory error: {e}")

    def retrieve_similar(self, query: str, n: int = 3) -> List[dict]:
        """
        Retrieve similar incidents from ChromaDB with temporal decay weighting.
        final_score = cosine_similarity * (0.7 + 0.3 * recency_factor)
        where recency_factor = exp(-days_since / 30)
        """
        if not self.collection:
            # Return seed incidents as fallback
            return [
                {
                    **inc,
                    "similarity": 0.85 - i * 0.1,
                    "days_ago": int((time.time() - inc["timestamp"]) / 86400),
                    "recency_factor": round(math.exp(-((time.time() - inc["timestamp"]) / 86400) / 30), 3),
                    "final_score": round((0.85 - i * 0.1) * (0.7 + 0.3 * math.exp(-((time.time() - inc["timestamp"]) / 86400) / 30)), 3),
                }
                for i, inc in enumerate(SEED_INCIDENTS[:n])
            ]

        try:
            results = self.collection.query(
                query_texts=[query],
                n_results=min(n * 2, 10),  # Get more and re-rank
            )

            if not results or not results.get("documents"):
                return []

            scored_results = []
            for i, (doc, meta, dist) in enumerate(zip(
                results["documents"][0],
                results["metadatas"][0],
                results["distances"][0],
            )):
                cosine_sim = 1 - dist  # ChromaDB returns distance
                ts = float(meta.get("timestamp", time.time()))
                days_since = (time.time() - ts) / 86400
                recency_factor = math.exp(-days_since / 30)
                final_score = cosine_sim * (0.7 + 0.3 * recency_factor)

                scored_results.append({
                    "id": results["ids"][0][i] if results.get("ids") else f"INC-{i}",
                    "summary": doc,
                    "similarity": round(cosine_sim, 3),
                    "days_ago": int(days_since),
                    "recency_factor": round(recency_factor, 3),
                    "final_score": round(final_score, 3),
                    "outcome": meta.get("outcome", "unknown"),
                    "process_id": meta.get("process_id", ""),
                    "resolution": meta.get("resolution", ""),
                    "z_score": float(meta.get("z_score", 0)),
                    "metric": meta.get("metric", ""),
                })

            # Sort by final_score (temporal decay weighted)
            scored_results.sort(key=lambda x: x["final_score"], reverse=True)
            return scored_results[:n]

        except Exception as e:
            print(f"Memory retrieval error: {e}")
            return []

    async def record_event(self, event: dict):
        """Record an event as a narrative audit entry."""
        state["agents"]["scribe"] = "active"

        event_type = event.get("event_type", "UNKNOWN")
        event_data = event.get("data", {})
        timestamp = event.get("timestamp", time.time())

        # Format time as IST
        import datetime
        ist_time = datetime.datetime.fromtimestamp(
            timestamp,
            tz=datetime.timezone(datetime.timedelta(hours=5, minutes=30))
        ).strftime("%H:%M:%S")

        # Generate narrative
        narrative = await self._generate_narrative(event_type, event_data, ist_time)

        # Determine agent color
        agent_colors = {
            "ANOMALY_DETECTED": "sentinel",
            "COUNTERFACTUAL_GENERATED": "oracle",
            "HUMAN_APPROVED": "oracle",
            "RESOLUTION_COMPLETE": "executor",
        }

        entry = {
            "id": f"AUDIT-{len(self.audit_entries) + 1}",
            "timestamp": timestamp,
            "time_str": ist_time,
            "event_type": event_type,
            "narrative": narrative,
            "agent": agent_colors.get(event_type, "scribe"),
        }

        self.audit_entries.append(entry)

        # Upsert into ChromaDB
        if self.collection and event_type in ("ANOMALY_DETECTED", "RESOLUTION_COMPLETE"):
            try:
                self.collection.upsert(
                    ids=[entry["id"]],
                    documents=[narrative],
                    metadatas=[{
                        "timestamp": str(timestamp),
                        "outcome": "success" if event_type == "RESOLUTION_COMPLETE" else "pending",
                        "process_id": event_data.get("process_id",
                            event_data.get("data", {}).get("process_id", "PO-2847")),
                        "event_type": event_type,
                    }],
                )
            except Exception as e:
                print(f"ChromaDB upsert error: {e}")

        # Broadcast audit entry
        if self.broadcast:
            await self.broadcast({
                "type": "audit_entry",
                "data": entry,
            })

        # Also retrieve and broadcast memory context
        similar = self.retrieve_similar(narrative, n=3)
        if self.broadcast:
            await self.broadcast({
                "type": "memory_context",
                "data": {
                    "query": narrative[:100],
                    "retrieved": similar,
                    "incidents": self.incidents,
                },
            })

        state["agents"]["scribe"] = "idle"
        return entry

    async def _generate_narrative(self, event_type: str, data: dict, ist_time: str) -> str:
        """Generate English narrative paragraph — LLM or fallback."""
        # Use fallback templates for demo reliability
        template = FALLBACK_NARRATIVES.get(event_type, "")

        if event_type == "ANOMALY_DETECTED":
            anomaly = data if isinstance(data, dict) else {}
            baselines = anomaly.get("baselines", {})
            trigger = anomaly.get("trigger_metric", "vendor_latency_ms")
            bl = baselines.get(trigger, {"mean": 2340, "std": 180})

            narrative = template.format(
                time=ist_time,
                z_score=anomaly.get("max_z_score", 3.1),
                metric=trigger,
                process_id=anomaly.get("process_id", "PO-2847"),
                requester=anomaly.get("requester", "Rajesh Kumar"),
                consecutive=anomaly.get("consecutive_ticks", 12),
                mean=f"{bl.get('mean', 2340):.0f}ms" if "latency" in trigger else f"{bl.get('mean', 0):.2f}",
                std=f"{bl.get('std', 180):.0f}ms" if "latency" in trigger else f"{bl.get('std', 0):.2f}",
                sla_prob=anomaly.get("sla_breach_probability", 87),
            )

        elif event_type == "HUMAN_APPROVED":
            path_data = data.get("path", data) if isinstance(data, dict) else {}
            narrative = template.format(
                time=ist_time,
                approver=data.get("approver", "Ananya Singh"),
                label=path_data.get("label", "Conservative"),
                process_id=path_data.get("process_id", state.get("current_anomaly", {}).get("process_id", "PO-2847")),
                action=path_data.get("action", "Reroute to backup vendor pool"),
                original_sla=87,
                new_sla=87 - path_data.get("sla_risk_reduction", 73),
                cost=path_data.get("cost_delta_inr", 0),
                eta=path_data.get("eta_minutes", 8),
            )

        elif event_type == "RESOLUTION_COMPLETE":
            resolution = data if isinstance(data, dict) else {}
            details = resolution.get("details", {})
            narrative = FALLBACK_NARRATIVES["RESOLUTION_COMPLETE"].format(
                time=ist_time,
                tool=resolution.get("tool", "reroute_vendor"),
                process_id=state.get("current_anomaly", {}).get("process_id", "PO-2847"),
                details=resolution.get("message", "Resolution completed."),
                original_sla=87,
                new_sla=state.get("sla_breach_probability", 14),
                reduction=87 - state.get("sla_breach_probability", 14),
                resolution_time=int(time.time() - state.get("current_anomaly", {}).get("detected_at", time.time())),
            )

        else:
            narrative = f"At {ist_time} IST, event {event_type} was recorded in the ORACLE audit trail."

        return narrative
