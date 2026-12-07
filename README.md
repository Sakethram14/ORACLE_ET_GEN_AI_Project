# ORACLE — Multi-Agent Process Healing System

> Enterprise AI system that detects, reasons about, and heals procurement pipeline anomalies in real time using 5 coordinated AI agents.

![Status](https://img.shields.io/badge/status-hackathon%20demo-blueviolet)
![Agents](https://img.shields.io/badge/agents-5-green)
![Stack](https://img.shields.io/badge/stack-Next.js%20%2B%20FastAPI-blue)

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up --build
```
Then open [http://localhost:3000](http://localhost:3000)

### Option 2: Manual Setup

**Backend:**
```bash
cd backend
pip install -r requirements.txt
# Optional: export ANTHROPIC_API_KEY=your_key_here
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the dashboard connects to the backend WebSocket at `ws://localhost:8000/ws`.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Frontend (Next.js 14 + TypeScript + Tailwind)          │
│  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌────────┐      │
│  │Heartbeat│ │Counterfct│ │  Audit  │ │ Memory │      │
│  │  Chart  │ │ Triptych │ │  Rail   │ │ Graph  │      │
│  └────┬────┘ └────┬─────┘ └────┬────┘ └───┬────┘      │
│       └───────────┴────────────┴───────────┘           │
│                    WebSocket                            │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│  Backend (FastAPI + Python)                              │
│  ┌──────────┐   ┌────────┐   ┌──────────┐              │
│  │ Sentinel │──▶│ Oracle │──▶│ Executor │              │
│  │ (detect) │   │(reason)│   │ (heal)   │              │
│  └──────────┘   └────────┘   └──────────┘              │
│  ┌──────────┐   ┌────────┐                              │
│  │  Scribe  │   │ Herald │                              │
│  │ (audit)  │   │(voice) │                              │
│  └──────────┘   └────────┘                              │
│        │                                                 │
│  ┌─────┴─────┐  ┌──────────┐                            │
│  │  ChromaDB │  │  Redis   │                            │
│  │ (memory)  │  │(streams) │                            │
│  └───────────┘  └──────────┘                            │
└──────────────────────────────────────────────────────────┘
```

## 🤖 The 5 Agents

| Agent | Role | Trigger | Output |
|-------|------|---------|--------|
| **🛡️ Sentinel** | Anomaly detection | Every telemetry tick | `ANOMALY_DETECTED` event |
| **🔮 Oracle** | Counterfactual reasoning | Anomaly detected | 3 healing paths with chain-of-thought |
| **⚡ Executor** | Resolution execution | Human approval | `RESOLUTION_RESULT` event |
| **📜 Scribe** | Narrative audit | All events | English prose + ChromaDB memory |
| **📢 Herald** | Voice briefing | Voice command | Spoken 3-sentence summary |

## 🔬 5 Novel Features

1. **Behavioral Fingerprinting** — Adaptive Z-score anomaly detection, no hardcoded rules
2. **Counterfactual Reasoning** — LLM simulates 3 parallel futures with chain-of-thought
3. **Temporal Memory Decay** — ChromaDB + `score = cosine_sim × (0.7 + 0.3 × e^(-days/30))`
4. **Narrative Audit Trail** — English prose paragraphs, not JSON logs
5. **Voice-First Oversight** — Web Speech API + waveform visualization

## 📊 Demo Scenario Values

The figures below are **illustrative values built into the demo scenario**, not measurements from a real deployment:

- **87% → 14%**: the SLA-breach probability shown in the demo. The starting value (87%) and the reduction applied by the chosen remediation path are constants in `backend/agents/executor.py` and `backend/agents/scribe.py`.
- The anomaly itself is injected on purpose by the synthetic telemetry generator, so the detection always has something to find.
- Remediation actions (`reroute_vendor`, `escalate_manager`, `extend_window`) are mock tools; no external system is contacted.

Business-impact estimates used in the hackathon pitch (hours saved per employee, value reclaimed, time to resolution) were assumptions for the presentation and are not computed anywhere in this codebase.

## 🔧 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | No | — | Claude API key (fallback responses used if missing) |
| `MOCK_REDIS` | No | `true` | Use in-memory bus instead of Redis |
| `REDIS_HOST` | No | `localhost` | Redis server hostname |
| `REDIS_PORT` | No | `6379` | Redis server port |

## 📁 Project Structure

```
├── backend/
│   ├── main.py              # FastAPI app + WebSocket
│   ├── telemetry_gen.py     # Synthetic data generator
│   ├── redis_utils.py       # Event bus (Redis/in-memory)
│   └── agents/
│       ├── sentinel.py      # Z-score anomaly detection
│       ├── oracle_agent.py  # Counterfactual reasoning
│       ├── executor.py      # Resolution execution
│       ├── scribe.py        # Narrative audit + memory
│       └── herald.py        # Voice briefing
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Main dashboard
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Design system
│   ├── components/
│   │   ├── HeartbeatChart.tsx
│   │   ├── CounterfactualTriptych.tsx
│   │   ├── AuditRail.tsx
│   │   ├── MemoryGraph.tsx
│   │   ├── VoiceOverlay.tsx
│   │   ├── AgentStatusBar.tsx
│   │   └── MetricCards.tsx
│   └── hooks/
│       └── useWebSocket.ts
├── docs/
│   └── architecture.md
├── demo/
│   └── script.md
├── docker-compose.yml
└── README.md
```
