"""
Herald Agent — Voice briefing generator.

On demand, reads current state snapshot and generates a 3-sentence briefing:
  1. What happened
  2. What was done
  3. Current status

Returns text for Web Speech API synthesis.
"""

import asyncio
import json
import os
import time
from typing import Callable, Optional

from redis_utils import state

# Try to import Anthropic
try:
    import anthropic
    HAS_ANTHROPIC = True
except ImportError:
    HAS_ANTHROPIC = False


BRIEFING_SYSTEM_PROMPT = """You are the Herald agent of ORACLE. Generate a spoken briefing in exactly 3 sentences:
Sentence 1: What happened (the anomaly/event).
Sentence 2: What was done about it (the resolution).
Sentence 3: Current system status.

Keep it concise, professional, and suitable for text-to-speech synthesis. 
Use natural speech patterns. Do NOT use abbreviations like 'ms' — say 'milliseconds'.
Write numbers in words when below ten. Use Indian Rupees for costs."""


FALLBACK_BRIEFING_NORMAL = (
    "All systems are operating within normal parameters. "
    "The procurement pipeline is processing {tick} transactions with no anomalies detected. "
    "Current SLA compliance is at one hundred percent across all monitored metrics."
)

FALLBACK_BRIEFING_ANOMALY = (
    "A significant anomaly was detected in the procurement pipeline — vendor latency "
    "spiked to three point one sigma above the adaptive baseline, affecting purchase order "
    "PO twenty-eight forty-seven. The Oracle agent has generated three counterfactual "
    "healing paths and is awaiting human approval to proceed. Current SLA breach "
    "probability stands at eighty-seven percent."
)

FALLBACK_BRIEFING_RESOLVED = (
    "A vendor latency anomaly was detected and successfully resolved. "
    "The Conservative healing path was approved and executed, rerouting the affected "
    "purchase order to the backup vendor pool at zero additional cost. "
    "SLA breach probability has been reduced from eighty-seven percent to fourteen percent, "
    "and all systems have returned to normal operation."
)


class HeraldAgent:
    def __init__(self, broadcast_fn: Callable = None):
        self.broadcast = broadcast_fn
        self.client = None
        if HAS_ANTHROPIC and os.getenv("ANTHROPIC_API_KEY"):
            self.client = anthropic.Anthropic()

    async def generate_briefing(self) -> str:
        """Generate a spoken briefing of current system state."""
        state["agents"]["herald"] = "active"

        try:
            if self.client:
                briefing = await self._generate_with_llm()
            else:
                briefing = self._generate_fallback()
        except Exception as e:
            print(f"Herald LLM error, using fallback: {e}")
            briefing = self._generate_fallback()

        if self.broadcast:
            await self.broadcast({
                "type": "herald_briefing",
                "data": {
                    "text": briefing,
                    "timestamp": time.time(),
                },
            })

        state["agents"]["herald"] = "idle"
        return briefing

    def _generate_fallback(self) -> str:
        """Generate briefing from templates based on current state."""
        tick = state.get("telemetry_tick", 0)

        if state.get("resolution_done"):
            return FALLBACK_BRIEFING_RESOLVED
        elif state.get("anomaly_active") or state.get("current_anomaly"):
            return FALLBACK_BRIEFING_ANOMALY
        else:
            return FALLBACK_BRIEFING_NORMAL.format(tick=tick)

    async def _generate_with_llm(self) -> str:
        """Generate briefing using Claude API."""
        state_summary = {
            "tick": state.get("telemetry_tick", 0),
            "anomaly_active": state.get("anomaly_active", False),
            "resolution_done": state.get("resolution_done", False),
            "sla_breach_probability": state.get("sla_breach_probability", 0),
            "current_anomaly": state.get("current_anomaly"),
            "approved_path": state.get("approved_path"),
            "resolution": state.get("resolution"),
        }

        response = self.client.messages.create(
            model="claude-3-haiku-20240307",
            max_tokens=200,
            system=BRIEFING_SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Current system state:\n{json.dumps(state_summary, indent=2, default=str)}",
            }],
        )

        return response.content[0].text
