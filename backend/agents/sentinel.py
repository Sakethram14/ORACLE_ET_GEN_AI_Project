"""
Sentinel Agent — Adaptive anomaly detection using behavioral fingerprinting.

Maintains a rolling 20-tick buffer per metric. Computes Z-scores from the buffer
(not hardcoded thresholds). Fires ANOMALY_DETECTED when max Z-score > 2.5σ.
"""

import asyncio
import time
import json
import numpy as np
from typing import Callable, Dict, List, Optional
from collections import deque

from redis_utils import state


class SentinelAgent:
    WINDOW_SIZE = 20
    Z_THRESHOLD = 2.5
    CONSECUTIVE_THRESHOLD = 3  # Need 3 consecutive breaches to fire

    METRICS = ["vendor_latency_ms", "approval_time_hrs", "budget_burn_rate"]

    def __init__(self, broadcast_fn: Callable = None):
        self.broadcast = broadcast_fn
        self.buffers: Dict[str, deque] = {
            m: deque(maxlen=self.WINDOW_SIZE) for m in self.METRICS
        }
        self.baselines: Dict[str, Dict[str, float]] = {
            m: {"mean": 0.0, "std": 1.0} for m in self.METRICS
        }
        self.consecutive_breaches = 0
        self.anomaly_fired = False

    def _compute_z_scores(self, data: dict) -> Dict[str, float]:
        """Compute Z-score for each metric using the rolling buffer."""
        z_scores = {}
        for metric in self.METRICS:
            value = data.get(metric, 0)
            buf = self.buffers[metric]

            if len(buf) < 5:
                z_scores[metric] = 0.0
                continue

            arr = np.array(list(buf))
            mean = np.mean(arr)
            std = np.std(arr)

            self.baselines[metric] = {
                "mean": round(float(mean), 4),
                "std": round(float(max(std, 0.001)), 4),
            }

            if std < 0.001:
                z_scores[metric] = 0.0
            else:
                z_scores[metric] = round(float(abs((value - mean) / std)), 4)

        return z_scores

    def get_baseline_info(self) -> dict:
        """Return current adaptive baselines for UI display."""
        return {
            metric: {
                "mean": self.baselines[metric]["mean"],
                "std": self.baselines[metric]["std"],
                "lower": round(self.baselines[metric]["mean"] - self.baselines[metric]["std"], 4),
                "upper": round(self.baselines[metric]["mean"] + self.baselines[metric]["std"], 4),
            }
            for metric in self.METRICS
        }

    async def process_tick(self, data: dict, tick: int) -> Optional[dict]:
        """
        Process a single telemetry tick.
        Returns anomaly info dict if anomaly detected, else None.
        """
        state["agents"]["sentinel"] = "active"

        # Add current values to buffers
        for metric in self.METRICS:
            self.buffers[metric].append(data.get(metric, 0))

        # Need at least 10 ticks to have a meaningful baseline
        if tick < 10:
            state["agents"]["sentinel"] = "idle"
            return None

        # Compute Z-scores
        z_scores = self._compute_z_scores(data)
        max_z = float(max(z_scores.values())) if z_scores else 0.0

        # Track consecutive breaches
        if max_z > self.Z_THRESHOLD:
            self.consecutive_breaches += 1
        else:
            self.consecutive_breaches = 0

        # Broadcast Z-scores for UI
        if self.broadcast:
            await self.broadcast({
                "type": "z_scores",
                "data": {
                    "z_scores": z_scores,
                    "max_z": max_z,
                    "threshold": self.Z_THRESHOLD,
                    "tick": tick,
                    "breaching": max_z > self.Z_THRESHOLD,
                },
            })

        # Fire anomaly if consecutive threshold met and not already fired
        if self.consecutive_breaches >= self.CONSECUTIVE_THRESHOLD and not self.anomaly_fired:
            self.anomaly_fired = True
            state["agents"]["sentinel"] = "idle"

            # Compute SLA breach probability based on Z-score magnitude
            sla_breach_prob = min(99, int(50 + float(max_z) * 12))
            state["sla_breach_probability"] = sla_breach_prob

            anomaly_data = {
                "detected_at": time.time(),
                "tick": tick,
                "z_scores": z_scores,
                "max_z_score": round(float(max_z), 2),
                "consecutive_ticks": self.consecutive_breaches,
                "baselines": self.get_baseline_info(),
                "trigger_metric": max(z_scores, key=z_scores.get),
                "process_id": data.get("process_id", "PO-2847"),
                "requester": data.get("requester", "Rajesh Kumar"),
                "sla_breach_probability": sla_breach_prob,
                "current_values": {
                    m: data.get(m, 0) for m in self.METRICS
                },
            }

            return anomaly_data

        state["agents"]["sentinel"] = "idle"
        return None
