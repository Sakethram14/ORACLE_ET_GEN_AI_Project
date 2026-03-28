"""
Executor Agent — Executes the human-approved healing path.

Waits for HUMAN_APPROVED event, calls the mock tool matching the chosen path
(reroute_vendor, escalate_manager, extend_window), publishes RESOLUTION_RESULT.
"""

import asyncio
import time
from typing import Callable, Dict, Optional

from redis_utils import state


class ExecutorAgent:
    def __init__(self, broadcast_fn: Callable = None):
        self.broadcast = broadcast_fn

    async def execute_path(self, path: dict):
        """Execute the approved healing path."""
        state["agents"]["executor"] = "executing"

        tool = path.get("tool", "reroute_vendor")
        label = path.get("label", "Conservative")

        if self.broadcast:
            await self.broadcast({
                "type": "executor_started",
                "data": {
                    "tool": tool,
                    "label": label,
                    "message": f"Executing {label} path: {tool}",
                },
            })

        # Simulate execution time
        await asyncio.sleep(3)

        # Execute the mock tool
        result = await self._run_mock_tool(tool, path)

        # Update state
        state["agents"]["executor"] = "idle"
        state["resolution"] = result
        state["resolution_done"] = True

        # Reduce SLA breach probability based on path
        reduction = path.get("sla_risk_reduction", 50)
        new_sla = max(0, state.get("sla_breach_probability", 87) - reduction)
        state["sla_breach_probability"] = new_sla

        if self.broadcast:
            await self.broadcast({
                "type": "resolution_result",
                "data": {
                    **result,
                    "sla_breach_probability": new_sla,
                    "original_sla": 87,
                },
            })

        # Trigger scribe to record resolution
        from agents.scribe import ScribeAgent
        # (scribe will be triggered from main.py in the actual flow)

        return result

    async def _run_mock_tool(self, tool: str, path: dict) -> dict:
        """Execute a mock resolution tool."""
        timestamp = time.time()

        if tool == "reroute_vendor":
            return {
                "tool": "reroute_vendor",
                "status": "success",
                "timestamp": timestamp,
                "details": {
                    "action": "Rerouted PO-2847 to backup vendor pool",
                    "vendor_pool": "Tier-2 Approved List",
                    "vendors_contacted": 3,
                    "expected_response_time": "< 2 hours",
                    "cost_delta_inr": 0,
                    "sla_risk_reduction": path.get("sla_risk_reduction", 73),
                },
                "message": "Vendor rerouting completed successfully. 3 backup vendors contacted from Tier-2 approved pool.",
            }

        elif tool == "escalate_manager":
            return {
                "tool": "escalate_manager",
                "status": "success",
                "timestamp": timestamp,
                "details": {
                    "action": "Escalated to Procurement Manager",
                    "manager": "Vikram Patel",
                    "approval_memo": "Auto-drafted — anomaly citation attached",
                    "expected_response_time": "< 30 minutes",
                    "cost_delta_inr": 1200,
                    "sla_risk_reduction": path.get("sla_risk_reduction", 61),
                },
                "message": "Escalation sent to Vikram Patel with auto-drafted approval memo.",
            }

        elif tool == "extend_window":
            return {
                "tool": "extend_window",
                "status": "success",
                "timestamp": timestamp,
                "details": {
                    "action": "Extended approval window + engaged emergency vendor",
                    "window_extension": "48 hours",
                    "emergency_vendor": "FastTrack Procurement Services",
                    "premium_rate": "3.2x standard",
                    "cost_delta_inr": 8500,
                    "sla_risk_reduction": path.get("sla_risk_reduction", 91),
                },
                "message": "Approval window extended by 48hrs. Emergency vendor engaged at premium rate.",
            }

        return {
            "tool": tool,
            "status": "success",
            "timestamp": timestamp,
            "details": {"action": f"Executed {tool}"},
            "message": f"Tool {tool} executed successfully.",
        }
