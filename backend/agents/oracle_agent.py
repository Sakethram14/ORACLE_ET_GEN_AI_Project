"""
Oracle Agent — Counterfactual reasoning with simulation.

On ANOMALY_DETECTED, generates 3 resolution paths using LLM (Claude).
Each path includes: action, sla_risk_reduction, cost_delta_inr, eta_minutes,
confidence, narrative. Streams reasoning tokens for UI typewriter animation.

Falls back to hardcoded demo paths if API unavailable.
"""

import asyncio
import json
import os
import time
from typing import Callable, Dict, List, Optional

from redis_utils import state

# Try to import Anthropic
try:
    import anthropic
    HAS_ANTHROPIC = True
except ImportError:
    HAS_ANTHROPIC = False


SYSTEM_PROMPT = """You are ORACLE, an enterprise process healing AI that simulates parallel futures.

Given the anomaly context and past incidents from memory, generate EXACTLY 3 resolution paths.
For each path, reason step by step through:
(a) what this action changes in the system
(b) how that affects SLA risk percentage
(c) what it costs in INR
(d) estimated resolution time in minutes

The three paths should represent:
1. CONSERVATIVE — lowest risk, no additional cost (e.g., reroute to backup vendor)
2. MODERATE — balanced approach (e.g., escalate to manager for manual override)
3. AGGRESSIVE — fastest resolution but higher cost (e.g., extend approval window + emergency vendor)

Output your step-by-step reasoning first, then output exactly this JSON structure:

```json
{
  "paths": [
    {
      "action": "string describing the action",
      "label": "Conservative|Moderate|Aggressive",
      "sla_risk_reduction": 0-100,
      "cost_delta_inr": signed integer (negative = savings),
      "eta_minutes": integer,
      "confidence": 0.0-1.0,
      "narrative": "2-sentence description of what this path does and its trade-offs",
      "tool": "reroute_vendor|escalate_manager|extend_window"
    }
  ]
}
```"""


# Hardcoded fallback paths for demo reliability
FALLBACK_PATHS = [
    {
        "action": "Reroute PO-2847 to backup vendor pool (Tier-2 approved list)",
        "label": "Conservative",
        "sla_risk_reduction": 73,
        "cost_delta_inr": 0,
        "eta_minutes": 8,
        "confidence": 0.89,
        "narrative": "Redirects the stalled procurement order to pre-approved backup vendors, bypassing the latency bottleneck entirely. Zero additional cost since Tier-2 vendors operate under the same framework agreement.",
        "tool": "reroute_vendor",
    },
    {
        "action": "Escalate to Procurement Manager with auto-drafted approval memo",
        "label": "Moderate",
        "sla_risk_reduction": 61,
        "cost_delta_inr": 1200,
        "eta_minutes": 15,
        "confidence": 0.74,
        "narrative": "Triggers manager escalation with a pre-filled approval memo citing the anomaly data. Moderate cost from expedited processing fees, but ensures human oversight on the resolution.",
        "tool": "escalate_manager",
    },
    {
        "action": "Extend approval window by 48hrs + engage emergency vendor at premium rate",
        "label": "Aggressive",
        "sla_risk_reduction": 91,
        "cost_delta_inr": 8500,
        "eta_minutes": 3,
        "confidence": 0.95,
        "narrative": "Immediately extends the SLA window while simultaneously engaging an emergency vendor at premium rates. Highest cost but virtually eliminates SLA breach risk within minutes.",
        "tool": "extend_window",
    },
]

FALLBACK_REASONING = """Analyzing the anomaly data...

The Sentinel has detected a significant deviation in vendor_latency_ms — currently at 3.1σ above the adaptive baseline (μ=2,340ms, σ=180ms). This sustained 12-tick anomaly pattern matches 3 similar incidents from our memory store.

**Reasoning through parallel futures:**

**Path 1 — Conservative (Reroute Vendor):**
→ Redirecting to backup vendor pool removes the primary bottleneck
→ Historical data shows Tier-2 vendors have 94% on-time delivery
→ SLA risk drops from 87% to ~14% (73-point reduction)
→ No additional cost — same framework agreement applies
→ Resolution ETA: ~8 minutes for rerouting to complete

**Path 2 — Moderate (Escalate Manager):**
→ Manager escalation triggers expedited approval pathway
→ Auto-drafted memo reduces decision latency by 60%
→ SLA risk drops from 87% to ~26% (61-point reduction)
→ ₹1,200 expedited processing fee
→ Resolution ETA: ~15 minutes including manager response time

**Path 3 — Aggressive (Extend Window + Emergency Vendor):**
→ SLA window extension buys immediate breathing room
→ Emergency vendor engagement at 3.2x premium rate
→ SLA risk drops from 87% to ~4% (91-point reduction — near elimination)
→ ₹8,500 premium vendor engagement cost
→ Resolution ETA: ~3 minutes — fastest possible resolution

Generating structured resolution paths..."""


class OracleAgent:
    def __init__(self, broadcast_fn: Callable = None):
        self.broadcast = broadcast_fn
        self.client = None
        if HAS_ANTHROPIC and os.getenv("ANTHROPIC_API_KEY"):
            self.client = anthropic.Anthropic()

    async def generate_paths(self, anomaly_data: dict):
        """Generate 3 counterfactual healing paths."""
        state["agents"]["oracle"] = "active"

        try:
            if self.client:
                await self._generate_with_llm(anomaly_data)
            else:
                await self._generate_fallback(anomaly_data)
        except Exception as e:
            print(f"Oracle LLM error, using fallback: {e}")
            await self._generate_fallback(anomaly_data)

        state["agents"]["oracle"] = "idle"

    async def _generate_fallback(self, anomaly_data: dict):
        """Use hardcoded paths for demo reliability."""

        # Stream reasoning text token by token
        if self.broadcast:
            await self.broadcast({
                "type": "oracle_reasoning_start",
                "data": {"status": "Reasoning..."},
            })

            # Simulate streaming reasoning
            words = FALLBACK_REASONING.split(" ")
            chunk = ""
            for i, word in enumerate(words):
                chunk += word + " "
                if i % 4 == 0:  # Send every 4 words
                    await self.broadcast({
                        "type": "oracle_reasoning_chunk",
                        "data": {"text": chunk},
                    })
                    chunk = ""
                    await asyncio.sleep(0.05)

            if chunk:
                await self.broadcast({
                    "type": "oracle_reasoning_chunk",
                    "data": {"text": chunk},
                })

            await asyncio.sleep(0.3)

            # Send complete reasoning
            await self.broadcast({
                "type": "oracle_reasoning_complete",
                "data": {"full_text": FALLBACK_REASONING},
            })

        # Store and broadcast paths
        state["counterfactual_paths"] = FALLBACK_PATHS
        state["sla_breach_probability"] = 87

        if self.broadcast:
            await self.broadcast({
                "type": "counterfactual_paths",
                "data": {
                    "paths": FALLBACK_PATHS,
                    "sla_breach_probability": 87,
                    "anomaly": anomaly_data,
                },
            })

    async def _generate_with_llm(self, anomaly_data: dict):
        """Generate paths using Claude API with streaming."""
        if self.broadcast:
            await self.broadcast({
                "type": "oracle_reasoning_start",
                "data": {"status": "Reasoning..."},
            })

        user_prompt = f"""Anomaly detected in procurement pipeline:
- Trigger metric: {anomaly_data.get('trigger_metric', 'vendor_latency_ms')}
- Max Z-score: {anomaly_data.get('max_z_score', 3.1)}
- Sustained ticks: {anomaly_data.get('consecutive_ticks', 12)}
- Process ID: {anomaly_data.get('process_id', 'PO-2847')}
- Current values: {json.dumps(anomaly_data.get('current_values', {}))}
- Adaptive baselines: {json.dumps(anomaly_data.get('baselines', {}))}
- SLA breach probability: {anomaly_data.get('sla_breach_probability', 87)}%

Generate 3 resolution paths."""

        try:
            full_text = ""
            with self.client.messages.stream(
                model="claude-3-haiku-20240307",
                max_tokens=2000,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": user_prompt}],
            ) as stream:
                for text in stream.text_stream:
                    full_text += text
                    if self.broadcast:
                        await self.broadcast({
                            "type": "oracle_reasoning_chunk",
                            "data": {"text": text},
                        })
                    await asyncio.sleep(0.01)

            # Try to parse JSON from response
            paths = self._extract_paths(full_text)

            if self.broadcast:
                await self.broadcast({
                    "type": "oracle_reasoning_complete",
                    "data": {"full_text": full_text},
                })

            state["counterfactual_paths"] = paths
            state["sla_breach_probability"] = 87

            if self.broadcast:
                await self.broadcast({
                    "type": "counterfactual_paths",
                    "data": {
                        "paths": paths,
                        "sla_breach_probability": 87,
                        "anomaly": anomaly_data,
                    },
                })

        except Exception as e:
            print(f"LLM streaming error: {e}")
            await self._generate_fallback(anomaly_data)

    def _extract_paths(self, text: str) -> list:
        """Extract JSON paths from LLM response text."""
        try:
            # Find JSON block in the response
            start = text.find('```json')
            if start != -1:
                start = text.find('\n', start) + 1
                end = text.find('```', start)
                json_str = text[start:end].strip()
            else:
                # Try to find raw JSON
                start = text.find('{"paths"')
                if start == -1:
                    start = text.find('[{')
                if start != -1:
                    # Find matching end
                    brace_count = 0
                    for i in range(start, len(text)):
                        if text[i] in '{[':
                            brace_count += 1
                        elif text[i] in '}]':
                            brace_count -= 1
                        if brace_count == 0:
                            json_str = text[start:i+1]
                            break
                    else:
                        return FALLBACK_PATHS
                else:
                    return FALLBACK_PATHS

            parsed = json.loads(json_str)
            if isinstance(parsed, dict) and "paths" in parsed:
                return parsed["paths"]
            elif isinstance(parsed, list):
                return parsed
            return FALLBACK_PATHS
        except (json.JSONDecodeError, ValueError):
            return FALLBACK_PATHS
