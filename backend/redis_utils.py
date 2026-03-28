"""
Redis Streams utilities for ORACLE inter-agent messaging.
Supports both real Redis and an in-memory fallback for development.
"""

import os
import json
import asyncio
import time
from typing import Any, Callable, Coroutine, Dict, List, Optional

# ---------------------------------------------------------------------------
# In-memory event bus (used when MOCK_REDIS=true or Redis is unavailable)
# ---------------------------------------------------------------------------

class _InMemoryBus:
    """Drop-in replacement for Redis Streams using asyncio.Queue per stream."""

    def __init__(self):
        self._streams: Dict[str, List[asyncio.Queue]] = {}
        self._data: Dict[str, List[dict]] = {}

    async def publish(self, stream: str, data: dict) -> str:
        msg_id = f"{int(time.time() * 1000)}-0"
        entry = {"id": msg_id, **data}
        self._data.setdefault(stream, []).append(entry)
        for q in self._streams.get(stream, []):
            await q.put(entry)
        return msg_id

    def subscribe(self, stream: str) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue()
        self._streams.setdefault(stream, []).append(q)
        return q

    def unsubscribe(self, stream: str, q: asyncio.Queue):
        if stream in self._streams:
            self._streams[stream] = [x for x in self._streams[stream] if x is not q]

    async def read_all(self, stream: str) -> List[dict]:
        return list(self._data.get(stream, []))


_bus = _InMemoryBus()

# ---------------------------------------------------------------------------
# Determine mode
# ---------------------------------------------------------------------------

USE_MOCK = os.getenv("MOCK_REDIS", "true").lower() in ("true", "1", "yes")

_redis_client = None


async def _get_redis():
    global _redis_client
    if _redis_client is None:
        import redis.asyncio as aioredis
        _redis_client = aioredis.Redis(
            host=os.getenv("REDIS_HOST", "localhost"),
            port=int(os.getenv("REDIS_PORT", "6379")),
            decode_responses=True,
        )
    return _redis_client


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def publish_event(stream: str, data: dict) -> str:
    """Publish a message to a Redis Stream (or in-memory bus)."""
    if USE_MOCK:
        return await _bus.publish(stream, data)
    r = await _get_redis()
    payload = {k: json.dumps(v) if not isinstance(v, str) else v for k, v in data.items()}
    msg_id = await r.xadd(stream, payload)
    return msg_id


async def subscribe_stream(stream: str, callback: Callable[[dict], Coroutine], group: str = None):
    """
    Subscribe to a Redis Stream and call `callback(msg)` for each new message.
    For mock mode, uses an asyncio.Queue.
    For real Redis, uses XREAD in a loop (or XREADGROUP if group is given).
    """
    if USE_MOCK:
        q = _bus.subscribe(stream)
        try:
            while True:
                msg = await q.get()
                await callback(msg)
        finally:
            _bus.unsubscribe(stream, q)
    else:
        r = await _get_redis()
        last_id = "$"
        while True:
            results = await r.xread({stream: last_id}, count=10, block=1000)
            for _stream, messages in results:
                for msg_id, fields in messages:
                    last_id = msg_id
                    parsed = {}
                    for k, v in fields.items():
                        try:
                            parsed[k] = json.loads(v)
                        except (json.JSONDecodeError, TypeError):
                            parsed[k] = v
                    parsed["id"] = msg_id
                    await callback(parsed)


async def read_stream(stream: str, count: int = 100) -> List[dict]:
    """Read the last `count` messages from a stream."""
    if USE_MOCK:
        msgs = await _bus.read_all(stream)
        return msgs[-count:]
    r = await _get_redis()
    results = await r.xrevrange(stream, count=count)
    out = []
    for msg_id, fields in reversed(results):
        parsed = {}
        for k, v in fields.items():
            try:
                parsed[k] = json.loads(v)
            except (json.JSONDecodeError, TypeError):
                parsed[k] = v
        parsed["id"] = msg_id
        out.append(parsed)
    return out


# Global state store for agent statuses and current anomaly
state = {
    "agents": {
        "sentinel": "idle",
        "oracle": "idle",
        "executor": "idle",
        "scribe": "idle",
        "herald": "idle",
    },
    "current_anomaly": None,
    "counterfactual_paths": None,
    "approved_path": None,
    "resolution": None,
    "sla_breach_probability": 0,
    "baseline_learned": False,
    "telemetry_tick": 0,
}
