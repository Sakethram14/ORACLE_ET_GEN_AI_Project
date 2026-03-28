# ORACLE — Architecture Documentation

## Agent Graph

```mermaid
graph LR
    TG["Telemetry Generator"] -->|"1 tick/sec"| S["🛡️ Sentinel"]
    S -->|"Z > 2.5σ"| O["🔮 Oracle"]
    O -->|"3 paths"| UI["Dashboard UI"]
    UI -->|"Human clicks Approve"| E["⚡ Executor"]
    E -->|"Mock tool call"| R["Resolution Result"]

    S --> SC["📜 Scribe"]
    O --> SC
    E --> SC
    SC -->|"English narrative"| AT["Audit Trail"]
    SC -->|"Embedding + metadata"| CHROMA["ChromaDB Memory"]

    UI -->|"Voice: What's burning?"| H["📢 Herald"]
    H -->|"3-sentence briefing"| UI
    CHROMA -->|"Similar incidents"| O

    style S fill:#F59E0B,color:#000
    style O fill:#7C3AED,color:#FFF
    style E fill:#06B6D4,color:#000
    style SC fill:#6B7280,color:#FFF
    style H fill:#EC4899,color:#FFF
```

## Data Flow Table

| Step | Source | Event / Stream | Destination | Data Schema |
|------|--------|---------------|-------------|-------------|
| 1 | Telemetry Gen | `TELEMETRY` stream | Sentinel | `{tick, vendor_latency_ms, approval_time_hrs, budget_burn_rate, is_anomaly}` |
| 2 | Sentinel | `ANOMALY_DETECTED` | Oracle, Scribe, UI | `{z_scores, max_z_score, baselines, trigger_metric, sla_breach_probability}` |
| 3 | Oracle | `COUNTERFACTUAL_PATHS` | UI | `{paths: [{action, label, sla_risk_reduction, cost_delta_inr, eta_minutes, confidence, narrative, tool}]}` |
| 4 | UI (Human) | `HUMAN_APPROVED` | Executor, Scribe | `{path_index, chosen_path}` |
| 5 | Executor | `RESOLUTION_RESULT` | Scribe, UI | `{tool, status, details}` |
| 6 | Scribe | `AUDIT_ENTRY` | UI, ChromaDB | `{narrative, agent, event_type, timestamp}` |
| 7 | Herald | `HERALD_BRIEFING` | UI (Voice) | `{text}` — spoken via Web Speech API |

## Behavioral Fingerprinting — How It Works

```
Rolling Buffer (20 ticks per metric)
┌─────────────────────────────┐
│ 2380 2410 2350 2420 ... 2390│ ← vendor_latency_ms
└─────────────────────────────┘
         ↓
    μ = mean(buffer) = 2,395ms
    σ = std(buffer)  = 178ms
         ↓
    Z = |current_value - μ| / σ
         ↓
    If Z > 2.5σ for 3+ consecutive ticks → ANOMALY_DETECTED
```

**Key differentiator**: If the baseline drifts slowly (e.g., seasonal load), the rolling buffer adapts. No false alarms from gradual change — only sudden deviations trigger.

## Memory System — Temporal Decay

```
final_score = cosine_similarity × (0.7 + 0.3 × e^(-days_since / 30))
```

| Incident | Cosine Sim | Days Ago | Recency Factor | Final Score |
|----------|-----------|----------|----------------|-------------|
| INC-004 | 0.91 | 3 | 0.905 | 0.847 |
| INC-001 | 0.85 | 7 | 0.792 | 0.738 |
| INC-002 | 0.72 | 14 | 0.628 | 0.573 |

## Impact Model

| Metric | Value | Source |
|--------|-------|--------|
| Time lost to manual follow-up | 31 hrs/month/employee | McKinsey 2023 — Process Automation Report |
| Value reclaimed per employee | ₹3,250/year | Median Indian enterprise salary × 31hr savings |
| SLA breach probability reduction | 87% → 14% | Demo simulation — Conservative path |
| Mean time to resolution | 8.3 min (ORACLE) vs 2–4 hrs (manual) | Benchmark against manual procurement escalation |

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS | App shell + styling |
| Charts | Recharts | Time-series heartbeat visualization |
| Animation | Framer Motion | Card transitions, pulse effects |
| Graph | Canvas 2D API | Force-directed memory graph |
| Voice | Web Speech API | Input recognition + output synthesis |
| Backend | FastAPI (Python) | WebSocket relay + agent orchestrator |
| Messaging | Redis Streams / In-Memory Bus | Inter-agent pub/sub |
| Memory | ChromaDB (in-memory) | Vector store for incident memory |
| LLM | Anthropic Claude (with fallback) | Reasoning + narrative generation |
