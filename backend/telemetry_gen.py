"""
Synthetic Telemetry Generator for ORACLE demo.

Emits one tick per second with 3 metrics:
  - vendor_latency_ms: baseline ~2400ms, σ=180
  - approval_time_hrs: baseline ~4.2hrs, σ=0.5
  - budget_burn_rate: baseline ~0.82 (ratio), σ=0.04

At T+30s, injects anomaly burst lasting 15 ticks:
  - vendor_latency spikes 4x
  - approval_time drifts +2.8σ
  - budget_burn_rate accelerates to ~1.4
"""

import asyncio
import json
import time
import random
import numpy as np
from redis_utils import publish_event

# Baselines
BASELINES = {
    "vendor_latency_ms": {"mean": 2400, "std": 180},
    "approval_time_hrs": {"mean": 4.2, "std": 0.5},
    "budget_burn_rate": {"mean": 0.82, "std": 0.04},
}

ANOMALY_START_TICK = 30
ANOMALY_DURATION = 15


def generate_tick(tick: int) -> dict:
    """Generate a single telemetry tick."""
    is_anomaly = ANOMALY_START_TICK <= tick < ANOMALY_START_TICK + ANOMALY_DURATION

    if is_anomaly:
        # Gradually ramp up the anomaly
        progress = (tick - ANOMALY_START_TICK) / ANOMALY_DURATION
        ramp = min(1.0, progress * 2)  # ramps to full in half the duration

        vendor_latency = np.random.normal(
            BASELINES["vendor_latency_ms"]["mean"] * (1 + 3 * ramp),
            BASELINES["vendor_latency_ms"]["std"] * 1.5,
        )
        approval_time = np.random.normal(
            BASELINES["approval_time_hrs"]["mean"] + 2.8 * BASELINES["approval_time_hrs"]["std"] * ramp,
            BASELINES["approval_time_hrs"]["std"] * 1.2,
        )
        budget_burn = np.random.normal(
            BASELINES["budget_burn_rate"]["mean"] + 0.58 * ramp,
            BASELINES["budget_burn_rate"]["std"] * 2,
        )
    else:
        vendor_latency = np.random.normal(
            BASELINES["vendor_latency_ms"]["mean"],
            BASELINES["vendor_latency_ms"]["std"],
        )
        approval_time = np.random.normal(
            BASELINES["approval_time_hrs"]["mean"],
            BASELINES["approval_time_hrs"]["std"],
        )
        budget_burn = np.random.normal(
            BASELINES["budget_burn_rate"]["mean"],
            BASELINES["budget_burn_rate"]["std"],
        )

    return {
        "tick": tick,
        "timestamp": time.time(),
        "vendor_latency_ms": round(max(0, vendor_latency), 1),
        "approval_time_hrs": round(max(0, approval_time), 2),
        "budget_burn_rate": round(max(0, budget_burn), 4),
        "is_anomaly": is_anomaly,
        "process_id": f"PO-{2847 + (tick % 5)}",
        "requester": random.choice([
            "Rajesh Kumar", "Ananya Singh", "Vikram Patel",
            "Priya Sharma", "Arjun Reddy"
        ]),
    }


async def run_generator():
    """Main telemetry generation loop."""
    print("🔄 ORACLE Telemetry Generator started")
    print(f"   Anomaly injection at T+{ANOMALY_START_TICK}s, duration {ANOMALY_DURATION} ticks")
    print("   Publishing to stream: TELEMETRY")
    print()

    tick = 0
    while True:
        data = generate_tick(tick)
        await publish_event("TELEMETRY", {
            "type": "telemetry_tick",
            "data": json.dumps(data),
        })

        status = "🔴 ANOMALY" if data["is_anomaly"] else "🟢 Normal"
        print(
            f"  T+{tick:3d}s  {status}  "
            f"latency={data['vendor_latency_ms']:7.1f}ms  "
            f"approval={data['approval_time_hrs']:.2f}hrs  "
            f"burn={data['budget_burn_rate']:.4f}"
        )

        tick += 1
        await asyncio.sleep(1.0)


if __name__ == "__main__":
    asyncio.run(run_generator())
