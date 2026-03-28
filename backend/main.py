"""
ORACLE — FastAPI Backend
Multi-agent process healing system with WebSocket relay.
"""

import asyncio
import json
import os
import time
import traceback
from typing import List
from contextlib import asynccontextmanager

import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from redis_utils import publish_event, subscribe_stream, state
from telemetry_gen import generate_tick
from agents.sentinel import SentinelAgent
from agents.oracle_agent import OracleAgent
from agents.executor import ExecutorAgent
from agents.scribe import ScribeAgent
from agents.herald import HeraldAgent


# ---------------------------------------------------------------------------
# Custom JSON encoder to handle numpy types
# ---------------------------------------------------------------------------
class NumpyEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (np.integer,)):
            return int(obj)
        if isinstance(obj, (np.floating,)):
            return float(obj)
        if isinstance(obj, (np.bool_,)):
            return bool(obj)
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super().default(obj)


def safe_json(obj: dict) -> str:
    """JSON serialize with numpy support."""
    return json.dumps(obj, cls=NumpyEncoder, default=str)


# ---------------------------------------------------------------------------
# Connected WebSocket clients
# ---------------------------------------------------------------------------
connected_clients: List[WebSocket] = []


async def broadcast(msg: dict):
    """Send a message to all connected WebSocket clients."""
    dead = []
    try:
        text = safe_json(msg)
    except Exception as e:
        print(f"[BROADCAST] JSON encode error: {e}")
        return
    for ws in connected_clients:
        try:
            await ws.send_text(text)
        except Exception:
            dead.append(ws)
    for ws in dead:
        try:
            connected_clients.remove(ws)
        except ValueError:
            pass


# ---------------------------------------------------------------------------
# Agent instances
# ---------------------------------------------------------------------------
sentinel = SentinelAgent(broadcast_fn=broadcast)
oracle_agent = OracleAgent(broadcast_fn=broadcast)
executor = ExecutorAgent(broadcast_fn=broadcast)
scribe = ScribeAgent(broadcast_fn=broadcast)
herald = HeraldAgent(broadcast_fn=broadcast)


# ---------------------------------------------------------------------------
# Telemetry + Agent loop
# ---------------------------------------------------------------------------
async def telemetry_loop():
    """Generate telemetry ticks and pump through agents."""
    tick = 0
    print("=" * 60)
    print("  ORACLE Telemetry Loop Started")
    print("  Anomaly injection at T+30s, lasting 15 ticks")
    print("=" * 60)

    while True:
        try:
            data = generate_tick(tick)
            state["telemetry_tick"] = tick

            # Convert numpy values to native Python types for JSON
            clean_data = {
                "tick": int(tick),
                "timestamp": float(data["timestamp"]),
                "vendor_latency_ms": float(data["vendor_latency_ms"]),
                "approval_time_hrs": float(data["approval_time_hrs"]),
                "budget_burn_rate": float(data["budget_burn_rate"]),
                "is_anomaly": bool(data["is_anomaly"]),
                "process_id": str(data["process_id"]),
                "requester": str(data["requester"]),
            }

            # Broadcast raw telemetry to frontend
            await broadcast({
                "type": "telemetry_tick",
                "data": clean_data,
            })

            # Print tick status
            status = "🔴 ANOMALY" if clean_data["is_anomaly"] else "🟢 Normal"
            clients = len(connected_clients)
            print(
                f"  T+{tick:3d}s  {status}  "
                f"latency={clean_data['vendor_latency_ms']:7.1f}ms  "
                f"approval={clean_data['approval_time_hrs']:.2f}hrs  "
                f"burn={clean_data['budget_burn_rate']:.4f}  "
                f"[{clients} client(s)]"
            )

            # Sentinel processes tick
            try:
                anomaly_result = await sentinel.process_tick(clean_data, tick)
            except Exception as e:
                print(f"  [SENTINEL ERROR] {e}")
                anomaly_result = None

            if anomaly_result and not state.get("anomaly_active"):
                state["anomaly_active"] = True
                state["current_anomaly"] = anomaly_result
                print(f"\n  🚨 ANOMALY DETECTED at tick {tick}! Z-score: {anomaly_result.get('max_z_score', '?')}")

                # Broadcast anomaly detected
                await broadcast({
                    "type": "anomaly_detected",
                    "data": anomaly_result,
                })

                # Oracle generates counterfactual paths
                try:
                    asyncio.create_task(oracle_agent.generate_paths(anomaly_result))
                except Exception as e:
                    print(f"  [ORACLE ERROR] {e}")

                # Scribe records the detection
                try:
                    asyncio.create_task(scribe.record_event({
                        "event_type": "ANOMALY_DETECTED",
                        "data": anomaly_result,
                        "timestamp": time.time(),
                    }))
                except Exception as e:
                    print(f"  [SCRIBE ERROR] {e}")

            # Broadcast baseline info after first 15 ticks
            if tick == 15 and not state.get("baseline_learned"):
                state["baseline_learned"] = True
                baseline_info = sentinel.get_baseline_info()
                await broadcast({
                    "type": "baseline_learned",
                    "data": baseline_info,
                })
                print(f"\n  ✅ ADAPTIVE BASELINE LEARNED at tick {tick}")

            # Broadcast adaptive baseline every tick
            if tick >= 5:
                try:
                    baseline_info = sentinel.get_baseline_info()
                    await broadcast({
                        "type": "baseline_update",
                        "data": baseline_info,
                    })
                except Exception as e:
                    print(f"  [BASELINE ERROR] {e}")

            # Check if anomaly resolved (after anomaly window)
            if state.get("anomaly_active") and tick >= 55 and state.get("resolution_done"):
                state["anomaly_active"] = False
                state["sla_breach_probability"] = max(0, state.get("sla_breach_probability", 0) - 5)
                await broadcast({
                    "type": "system_restored",
                    "data": {
                        "tick": tick,
                        "sla_breach_probability": state["sla_breach_probability"],
                        "message": "System restored to normal operating parameters",
                    },
                })
                print(f"\n  🎉 SYSTEM RESTORED at tick {tick}")

            # Broadcast agent statuses
            await broadcast({
                "type": "agent_status",
                "data": state["agents"],
            })

        except Exception as e:
            print(f"\n  ❌ TELEMETRY LOOP ERROR at tick {tick}: {e}")
            traceback.print_exc()
            # DON'T crash — keep the loop running

        tick += 1
        await asyncio.sleep(1.0)


# ---------------------------------------------------------------------------
# App lifecycle
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start the telemetry loop
    task = asyncio.create_task(telemetry_loop())
    yield
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------
app = FastAPI(
    title="ORACLE — Multi-Agent Process Healing",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    connected_clients.append(ws)
    print(f"\n  📡 WebSocket client connected ({len(connected_clients)} total)")
    try:
        while True:
            raw = await ws.receive_text()
            msg = json.loads(raw)

            # Handle human approval
            if msg.get("type") == "approve_path":
                path_index = msg.get("path_index", 0)
                paths = state.get("counterfactual_paths", [])
                if paths and 0 <= path_index < len(paths):
                    chosen = paths[path_index]
                    state["approved_path"] = chosen
                    state["agents"]["executor"] = "executing"
                    print(f"\n  ✅ HUMAN APPROVED path {path_index}: {chosen.get('label', '?')}")

                    await broadcast({
                        "type": "path_approved",
                        "data": {"path": chosen, "index": path_index},
                    })

                    # Execute the approved path
                    asyncio.create_task(executor.execute_path(chosen))

                    # Scribe records approval
                    asyncio.create_task(scribe.record_event({
                        "event_type": "HUMAN_APPROVED",
                        "data": {"path": chosen, "approver": "Ananya Singh"},
                        "timestamp": time.time(),
                    }))

                    # Scribe records resolution after executor completes
                    async def record_resolution():
                        await asyncio.sleep(4)  # Wait for executor
                        if state.get("resolution"):
                            await scribe.record_event({
                                "event_type": "RESOLUTION_COMPLETE",
                                "data": state["resolution"],
                                "timestamp": time.time(),
                            })
                    asyncio.create_task(record_resolution())

            # Handle herald request
            elif msg.get("type") == "herald_briefing":
                print(f"\n  📢 Herald briefing requested")
                asyncio.create_task(herald.generate_briefing())

            # Handle voice command
            elif msg.get("type") == "voice_command":
                command = msg.get("text", "").lower()
                print(f"\n  🎤 Voice command: '{command}'")
                if "burning" in command or "status" in command or "update" in command:
                    asyncio.create_task(herald.generate_briefing())

    except WebSocketDisconnect:
        if ws in connected_clients:
            connected_clients.remove(ws)
        print(f"\n  📡 WebSocket client disconnected ({len(connected_clients)} remaining)")
    except Exception as e:
        if ws in connected_clients:
            connected_clients.remove(ws)
        print(f"\n  📡 WebSocket error: {e}")


@app.get("/api/health")
async def health():
    return {"status": "ok", "agents": state["agents"], "tick": state["telemetry_tick"]}


@app.get("/api/state")
async def get_state():
    return state


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
