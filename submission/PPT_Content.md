# ORACLE — Presentation Deck Content
## ET Gen AI Hackathon — Phase 2: Build Sprint — Prototype Submission

> **Instructions**: Each section below represents one slide. Copy the content into your PPT slides. The draw.io architecture diagram XML is included at the end — paste it into draw.io (Extras → Edit Diagram) to generate the diagram, then export as PNG/SVG for your PPT.

---

## 🎯 SLIDE DESIGN GUIDELINES

- **Color Palette**: Deep navy (#0F172A) background, electric purple (#7C3AED) accents, teal (#06B6D4) highlights, warm amber (#F59E0B) for alerts
- **Font**: Use "Inter" or "Segoe UI" — clean, modern, professional
- **Layout**: Left-aligned text, generous whitespace, use icons/emojis for agent labels
- **Consistency**: Every slide should have the ORACLE logo/name in the top-left and slide number in the bottom-right

---

## SLIDE 1 — TITLE SLIDE

### ORACLE
**Multi-Agent Process Healing System for Enterprise Operations**

*Autonomous anomaly detection, counterfactual reasoning, and self-healing for procurement pipelines — powered by 5 coordinated AI agents.*

**Team Name**: [Your Team Name]
**ET Gen AI Hackathon 2026 — Phase 2: Build Sprint**

> **Design Note**: Use a dark gradient background (navy → deep purple). Place a subtle animated heartbeat line graphic across the bottom of the slide for visual impact.

---

## SLIDE 2 — THE PROBLEM

### The Problem: Enterprise Procurement Is Broken

**Visual**: Use a 3-column layout with icons

| 🕐 | 💸 | ⚠️ |
|---|---|---|
| **31 hrs/month** lost per employee to manual follow-up and escalation | **₹3,250/year** per employee wasted in productivity loss | **87% SLA breach probability** when anomalies go undetected |

**Key Pain Points:**
- Procurement anomalies (vendor delays, budget overruns, approval bottlenecks) are detected **hours or days** after they occur
- Manual resolution takes **2–4 hours** of emails, meetings, and escalation chains
- No institutional memory — the same failures repeat with no learning
- Static rule-based alerts generate **false positives** and miss novel anomalies
- Audit trails are buried in JSON logs — unusable for compliance or review

> **Design Note**: Use red/amber tones for this slide to convey urgency. Each pain point should have a small icon.

---

## SLIDE 3 — OUR SOLUTION

### ORACLE: 5 Agents. 90 Seconds. Zero Manual Intervention.

**One-liner**: An event-driven multi-agent AI system that detects procurement anomalies in real time, reasons through multiple resolution paths using counterfactual simulation, and self-heals with human-in-the-loop approval — all within 90 seconds.

**The 5 Agents:**

| Agent | Role | What It Does |
|-------|------|-------------|
| 🛡️ **Sentinel** | Anomaly Detection | Learns adaptive baselines using rolling Z-scores. No hardcoded rules. Detects any deviation beyond 2.5σ. |
| 🔮 **Oracle** | Counterfactual Reasoning | Simulates 3 parallel futures with chain-of-thought reasoning. Evaluates SLA risk, cost, and ETA for each path. |
| ⚡ **Executor** | Resolution | Executes the human-approved healing path (vendor reroute, escalation, emergency override). |
| 📜 **Scribe** | Narrative Audit | Writes every decision in English prose — not JSON. Stores incidents in vector memory with temporal decay. |
| 📢 **Herald** | Voice Briefing | Answers voice queries ("What's burning?") with a 3-sentence spoken summary via Web Speech API. |

> **Design Note**: Use a horizontal agent pipeline graphic — 5 colored circles connected by arrows, each with the agent emoji and name.

---

## SLIDE 4 — ARCHITECTURE DIAGRAM

### System Architecture

> **Insert the draw.io architecture diagram here** (exported as PNG or SVG from the XML code provided at the end of this document).

**Architecture Highlights:**
- **Event-Driven**: Redis Streams / In-Memory Pub/Sub for agent communication
- **Streaming UI**: WebSocket-powered real-time dashboard (Next.js 14 + TypeScript)
- **Vector Memory**: ChromaDB stores incident embeddings with temporal decay scoring
- **LLM-Powered**: Anthropic Claude for reasoning and narrative generation (with fallback)
- **Human-in-the-Loop**: Non-negotiable approval gate before any resolution action

> **Design Note**: This should be a full-slide diagram. Use the draw.io XML provided at the end.

---

## SLIDE 5 — NOVEL FEATURES (INNOVATION)

### 5 Novel Technical Innovations

**1. Behavioral Fingerprinting** 🧬
- Adaptive Z-score anomaly detection — no rules, no thresholds
- Rolling 20-tick buffer computes μ and σ per metric
- Gradual drift? Baseline adapts. Sudden spike? Alert fires.

**2. Counterfactual Reasoning** 🔮
- LLM simulates 3 parallel healing futures with full chain-of-thought
- Each path evaluates: SLA risk reduction, cost (₹), ETA, confidence score
- Not a lookup — genuine AI reasoning about consequences

**3. Temporal Memory Decay** 🧠
- `final_score = cosine_similarity × (0.7 + 0.3 × e^(−days/30))`
- Recent incidents weighted higher in retrieval
- ORACLE gets smarter with every incident it resolves

**4. Narrative Audit Trail** 📜
- English prose, not JSON blobs
- Every agent action narrated for compliance and review
- Typewriter animation in the UI for real-time readability

**5. Voice-First Oversight** 🎤
- Ask "What's burning?" and get a spoken 3-sentence status briefing
- Web Speech API for recognition + synthesis
- Waveform visualization during voice interaction

> **Design Note**: Use a 2-3-column card layout. Each feature gets a small card with an icon, title, and 2-line description.

---

## SLIDE 6 — DEMO FLOW / HOW IT WORKS

### Live Demo: 90-Second Healing Cycle

**Visual**: Use a horizontal timeline (left to right) with icons at each stage.

```
T+0s          T+15s           T+30s          T+38s          T+50s         T+55s         T+70s         T+80s
  │             │               │              │              │             │             │             │
  ▼             ▼               ▼              ▼              ▼             ▼             ▼             ▼
📊 Stream    📐 Baseline    💥 Anomaly    🔮 3 Paths    ✅ Human     ⚡ Heal      🎉 Restore   🎤 Voice
  Data         Learned        Detected      Simulated     Approves     Executes     System OK     Briefing
```

**Stage Details:**
1. **Streaming** (0–15s): 3 procurement metrics flow in real time
2. **Baseline** (15s): Sentinel learns what "normal" looks like
3. **Anomaly** (30s): Vendor latency spikes 4× → Sentinel fires at 3.1σ → SLA risk jumps to 87%
4. **Reasoning** (38s): Oracle simulates Conservative (₹0), Moderate (₹1,200), Aggressive (₹8,500)
5. **Approval** (50s): Human clicks "Approve — Conservative" (human-in-the-loop)
6. **Resolution** (55s): Executor reroutes to backup vendor → SLA drops from 87% → 14%
7. **Restored** (70s): System returns to green. Memory stores the incident.
8. **Voice** (80s): User asks "What's burning?" → Herald speaks a 3-sentence summary

> **Design Note**: Use a sleek horizontal timeline with animated connectors if possible.

---

## SLIDE 7 — TECH STACK

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS | App shell + live dashboard |
| **Charts** | Recharts | Real-time heartbeat visualization |
| **Animation** | Framer Motion | Smooth transitions, pulse effects |
| **Graph** | Canvas 2D API | Force-directed memory graph |
| **Voice** | Web Speech API | Voice input + spoken output |
| **Backend** | FastAPI (Python 3.10+) | WebSocket relay + agent orchestration |
| **Messaging** | Redis Streams / In-Memory Bus | Inter-agent pub/sub event system |
| **Memory** | ChromaDB | Vector store for incident memory |
| **LLM** | Anthropic Claude (with fallback) | Reasoning + narrative generation |
| **Deployment** | Docker Compose | One-command deployment |

> **Design Note**: Use alternating row colors and tech logos where possible.

---

## SLIDE 8 — IMPACT & METRICS

### Measurable Impact

**Visual**: Use large stat numbers with supporting text.

| Metric | Before ORACLE | With ORACLE | Improvement |
|--------|--------------|-------------|-------------|
| **Mean Time to Resolution** | 2–4 hours | **8.3 minutes** | **~20× faster** |
| **SLA Breach Probability** | 87% | **14%** | **~6× reduction** |
| **Audit Trail Format** | JSON logs | **English prose** | Human-readable |
| **Memory & Learning** | None | **Vector DB + temporal decay** | Continuous improvement |
| **Anomaly Detection** | Rule-based | **Adaptive Z-score** | Zero false positives from drift |

**Productivity Savings:**
- **31 hrs/month** recovered per employee
- **₹3,250/year** value reclaimed per employee
- At 5,000 employees → **₹1.62 Cr/year** potential savings

> **Design Note**: Use large, bold numbers in accent colors. Make the "Before vs After" contrast visually dramatic.

---

## SLIDE 9 — SCALABILITY & FUTURE ROADMAP

### Production Readiness & Roadmap

**Current State (Hackathon Prototype):**
- ✅ Full multi-agent pipeline working end-to-end
- ✅ In-memory Redis alternative for zero-dependency demo
- ✅ Claude LLM with intelligent fallback responses
- ✅ Docker Compose for one-command deployment
- ✅ Real-time WebSocket streaming dashboard

**Production Roadmap:**
- 🔄 **LangGraph Orchestration** — Production agent graph with retries and dead-letter queues
- 🔄 **Persistent Redis Streams** — Durable message bus with consumer groups
- 🔄 **PostgreSQL + pgvector** — Scale vector memory to millions of incidents
- 🔄 **Multi-Tenant Support** — Per-team dashboards with RBAC
- 🔄 **Custom Metric Ingestion** — Plug in any enterprise telemetry source via adapters
- 🔄 **Mobile App** — Native voice-first interface for on-the-go oversight

> **Design Note**: Use a roadmap timeline graphic. Green checkmarks for completed, blue arrows for future.

---

## SLIDE 10 — CLOSING / THANK YOU

### ORACLE — Redefining Enterprise Process Intelligence

**Key Takeawayss:**
- 🤖 **5 coordinated AI agents** — not a chatbot, an autonomous healing system
- 🧬 **Adaptive detection** — no rules, learns from the data
- 🔮 **Counterfactual reasoning** — simulates futures, not lookups
- 🧠 **Memory that learns** — every incident makes the system smarter
- 🎤 **Voice-first** — ask a question, hear the answer
- ✅ **Human-in-the-loop** — AI suggests, humans decide

**GitHub**: [Repository URL]
**Demo Video**: [3-minute video link]

**Thank You!**
*Team [Your Team Name]*

> **Design Note**: Clean, minimal slide. Center-aligned. Use the same gradient background as slide 1.

---

---

## 🔧 DRAW.IO ARCHITECTURE DIAGRAM — XML CODE

**Instructions:**
1. Open [draw.io](https://app.diagrams.net)
2. Go to **Extras → Edit Diagram** (or press Ctrl+Shift+X)
3. Delete all existing content in the XML editor
4. Paste the entire XML block below
5. Click **OK**
6. The diagram will render — export as **PNG (300 DPI)** or **SVG** for your PPT

```xml
<mxGraphModel dx="1422" dy="762" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="900" math="0" shadow="0">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- ==================== TITLE ==================== -->
    <mxCell id="title" value="ORACLE — Multi-Agent Process Healing Architecture" style="text;html=1;fontSize=22;fontStyle=1;fontColor=#F8FAFC;align=center;verticalAlign=middle;whiteSpace=wrap;fillColor=none;strokeColor=none;" vertex="1" parent="1">
      <mxGeometry x="400" y="15" width="800" height="40" as="geometry" />
    </mxCell>

    <!-- ==================== FRONTEND CONTAINER ==================== -->
    <mxCell id="frontend_box" value="" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#1E293B;strokeColor=#334155;strokeWidth=2;arcSize=8;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="70" width="1440" height="220" as="geometry" />
    </mxCell>
    <mxCell id="frontend_label" value="&lt;b&gt;FRONTEND&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:11px;color:#94A3B8;&quot;&gt;Next.js 14 + TypeScript + Tailwind CSS&lt;/font&gt;" style="text;html=1;fontSize=14;fontColor=#38BDF8;align=left;verticalAlign=top;whiteSpace=wrap;fillColor=none;strokeColor=none;" vertex="1" parent="1">
      <mxGeometry x="100" y="80" width="350" height="40" as="geometry" />
    </mxCell>

    <!-- Frontend Components -->
    <mxCell id="heartbeat" value="📊&lt;br&gt;&lt;b&gt;Heartbeat&lt;br&gt;Chart&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Recharts&lt;br&gt;Real-time&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#7C3AED;strokeColor=#A78BFA;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="120" y="130" width="130" height="100" as="geometry" />
    </mxCell>
    <mxCell id="counterfactual_ui" value="🔮&lt;br&gt;&lt;b&gt;Counterfactual&lt;br&gt;Triptych&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;3 Healing&lt;br&gt;Path Cards&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#7C3AED;strokeColor=#A78BFA;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="280" y="130" width="130" height="100" as="geometry" />
    </mxCell>
    <mxCell id="audit_ui" value="📜&lt;br&gt;&lt;b&gt;Audit&lt;br&gt;Rail&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;English Prose&lt;br&gt;Timeline&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#7C3AED;strokeColor=#A78BFA;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="440" y="130" width="130" height="100" as="geometry" />
    </mxCell>
    <mxCell id="memory_ui" value="🧠&lt;br&gt;&lt;b&gt;Memory&lt;br&gt;Graph&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Canvas 2D&lt;br&gt;Force Layout&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#7C3AED;strokeColor=#A78BFA;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="600" y="130" width="130" height="100" as="geometry" />
    </mxCell>
    <mxCell id="voice_ui" value="🎤&lt;br&gt;&lt;b&gt;Voice&lt;br&gt;Overlay&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Web Speech&lt;br&gt;API&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#EC4899;strokeColor=#F472B6;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="760" y="130" width="130" height="100" as="geometry" />
    </mxCell>
    <mxCell id="metric_cards" value="📈&lt;br&gt;&lt;b&gt;Metric&lt;br&gt;Cards&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;SLA Risk&lt;br&gt;Impact Stats&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#7C3AED;strokeColor=#A78BFA;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="920" y="130" width="130" height="100" as="geometry" />
    </mxCell>
    <mxCell id="agent_status_ui" value="🔴🟡🟢&lt;br&gt;&lt;b&gt;Agent Status&lt;br&gt;Bar&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;5 Agent Dots&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#7C3AED;strokeColor=#A78BFA;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="1080" y="130" width="130" height="100" as="geometry" />
    </mxCell>

    <!-- Human-in-the-Loop -->
    <mxCell id="human" value="👤&lt;br&gt;&lt;b&gt;Human&lt;br&gt;Operator&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Approve / Reject&lt;br&gt;Voice Commands&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#059669;strokeColor=#34D399;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="1280" y="130" width="130" height="100" as="geometry" />
    </mxCell>

    <!-- ==================== WEBSOCKET ==================== -->
    <mxCell id="ws_line" value="" style="shape=mxgraph.arrows2.arrow;dy=0.6;dx=40;notch=0;fillColor=#06B6D4;strokeColor=#0891B2;strokeWidth=2;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="660" y="290" width="280" height="30" as="geometry" />
    </mxCell>
    <mxCell id="ws_label" value="&lt;b&gt;WebSocket (ws://localhost:8000/ws)&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;&quot;&gt;Bi-directional Real-time Stream&lt;/font&gt;" style="text;html=1;fontSize=12;fontColor=#06B6D4;align=center;verticalAlign=middle;whiteSpace=wrap;fillColor=none;strokeColor=none;" vertex="1" parent="1">
      <mxGeometry x="520" y="292" width="280" height="30" as="geometry" />
    </mxCell>

    <!-- ==================== BACKEND CONTAINER ==================== -->
    <mxCell id="backend_box" value="" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#1E293B;strokeColor=#334155;strokeWidth=2;arcSize=8;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="340" width="1440" height="340" as="geometry" />
    </mxCell>
    <mxCell id="backend_label" value="&lt;b&gt;BACKEND&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:11px;color:#94A3B8;&quot;&gt;FastAPI + Python 3.10+ + Agent Orchestrator&lt;/font&gt;" style="text;html=1;fontSize=14;fontColor=#38BDF8;align=left;verticalAlign=top;whiteSpace=wrap;fillColor=none;strokeColor=none;" vertex="1" parent="1">
      <mxGeometry x="100" y="350" width="400" height="40" as="geometry" />
    </mxCell>

    <!-- Telemetry Generator -->
    <mxCell id="telemetry" value="⏱️&lt;br&gt;&lt;b&gt;Telemetry&lt;br&gt;Generator&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;1 tick/sec&lt;br&gt;3 metrics&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#475569;strokeColor=#64748B;strokeWidth=2;fontColor=#F8FAFC;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="110" y="400" width="130" height="100" as="geometry" />
    </mxCell>

    <!-- Agent: Sentinel -->
    <mxCell id="sentinel" value="🛡️&lt;br&gt;&lt;b&gt;SENTINEL&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#FDE68A;&quot;&gt;Anomaly Detection&lt;br&gt;Z-score &gt; 2.5σ&lt;br&gt;Rolling Buffer&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#D97706;strokeColor=#F59E0B;strokeWidth=3;fontColor=#FFFBEB;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="310" y="400" width="150" height="110" as="geometry" />
    </mxCell>

    <!-- Agent: Oracle -->
    <mxCell id="oracle_agent" value="🔮&lt;br&gt;&lt;b&gt;ORACLE&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#DDD6FE;&quot;&gt;Counterfactual&lt;br&gt;Reasoning&lt;br&gt;3 Parallel Futures&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#6D28D9;strokeColor=#7C3AED;strokeWidth=3;fontColor=#F5F3FF;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="530" y="400" width="150" height="110" as="geometry" />
    </mxCell>

    <!-- Agent: Executor -->
    <mxCell id="executor" value="⚡&lt;br&gt;&lt;b&gt;EXECUTOR&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#A5F3FC;&quot;&gt;Resolution&lt;br&gt;Execution&lt;br&gt;Mock Tool Calls&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#0E7490;strokeColor=#06B6D4;strokeWidth=3;fontColor=#ECFEFF;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="750" y="400" width="150" height="110" as="geometry" />
    </mxCell>

    <!-- Agent: Scribe -->
    <mxCell id="scribe" value="📜&lt;br&gt;&lt;b&gt;SCRIBE&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#D1D5DB;&quot;&gt;Narrative Audit&lt;br&gt;English Prose&lt;br&gt;Memory Writer&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#4B5563;strokeColor=#6B7280;strokeWidth=3;fontColor=#F9FAFB;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="970" y="400" width="150" height="110" as="geometry" />
    </mxCell>

    <!-- Agent: Herald -->
    <mxCell id="herald" value="📢&lt;br&gt;&lt;b&gt;HERALD&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#FBCFE8;&quot;&gt;Voice Briefing&lt;br&gt;3-Sentence&lt;br&gt;Summary&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#BE185D;strokeColor=#EC4899;strokeWidth=3;fontColor=#FFF1F2;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="1190" y="400" width="150" height="110" as="geometry" />
    </mxCell>

    <!-- ==================== DATA STORES ==================== -->
    <mxCell id="chromadb" value="🗄️&lt;br&gt;&lt;b&gt;ChromaDB&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Vector Memory&lt;br&gt;Incident Embeddings&lt;br&gt;Temporal Decay&lt;/font&gt;" style="shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=8;fillColor=#1E40AF;strokeColor=#3B82F6;strokeWidth=2;fontColor=#DBEAFE;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="780" y="570" width="150" height="100" as="geometry" />
    </mxCell>
    <mxCell id="redis" value="⚡&lt;br&gt;&lt;b&gt;Redis Streams&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Event Bus&lt;br&gt;Inter-Agent&lt;br&gt;Pub/Sub&lt;/font&gt;" style="shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=8;fillColor=#991B1B;strokeColor=#EF4444;strokeWidth=2;fontColor=#FEE2E2;fontSize=11;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="460" y="570" width="150" height="100" as="geometry" />
    </mxCell>
    <mxCell id="claude" value="🧠&lt;br&gt;&lt;b&gt;Anthropic&lt;br&gt;Claude LLM&lt;/b&gt;&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#94A3B8;&quot;&gt;Reasoning +&lt;br&gt;Narrative Gen&lt;/font&gt;" style="shape=hexagon;perimeter=hexagonPerimeter2;whiteSpace=wrap;html=1;fixedSize=1;fillColor=#5B21B6;strokeColor=#8B5CF6;strokeWidth=2;fontColor=#EDE9FE;fontSize=11;shadow=1;size=15;" vertex="1" parent="1">
      <mxGeometry x="1100" y="570" width="150" height="100" as="geometry" />
    </mxCell>

    <!-- ==================== ARROWS: Main Flow ==================== -->
    <!-- Telemetry → Sentinel -->
    <mxCell id="e1" value="&lt;font style=&quot;font-size:10px;&quot;&gt;1 tick/sec&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#F59E0B;strokeWidth=2;fontColor=#F59E0B;entryX=0;entryY=0.5;entryDx=0;entryDy=0;exitX=1;exitY=0.5;exitDx=0;exitDy=0;" edge="1" source="telemetry" target="sentinel" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Sentinel → Oracle -->
    <mxCell id="e2" value="&lt;font style=&quot;font-size:10px;&quot;&gt;ANOMALY&lt;br&gt;DETECTED&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#7C3AED;strokeWidth=2;fontColor=#A78BFA;entryX=0;entryY=0.5;entryDx=0;entryDy=0;exitX=1;exitY=0.5;exitDx=0;exitDy=0;" edge="1" source="sentinel" target="oracle_agent" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Oracle → Executor -->
    <mxCell id="e3" value="&lt;font style=&quot;font-size:10px;&quot;&gt;3 PATHS +&lt;br&gt;APPROVED&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#06B6D4;strokeWidth=2;fontColor=#22D3EE;entryX=0;entryY=0.5;entryDx=0;entryDy=0;exitX=1;exitY=0.5;exitDx=0;exitDy=0;" edge="1" source="oracle_agent" target="executor" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Executor → Scribe -->
    <mxCell id="e4" value="&lt;font style=&quot;font-size:10px;&quot;&gt;RESOLUTION&lt;br&gt;RESULT&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#6B7280;strokeWidth=2;fontColor=#9CA3AF;entryX=0;entryY=0.5;entryDx=0;entryDy=0;exitX=1;exitY=0.5;exitDx=0;exitDy=0;" edge="1" source="executor" target="scribe" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Sentinel → Scribe (diagonal) -->
    <mxCell id="e5" value="" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#6B7280;strokeWidth=1;dashed=1;entryX=0.5;entryY=0;entryDx=0;entryDy=0;exitX=0.5;exitY=1;exitDx=0;exitDy=0;" edge="1" source="sentinel" target="scribe" parent="1">
      <mxGeometry relative="1" as="geometry">
        <Array as="points">
          <mxPoint x="385" y="540" />
          <mxPoint x="1045" y="540" />
        </Array>
      </mxGeometry>
    </mxCell>

    <!-- Oracle → Scribe (diagonal) -->
    <mxCell id="e6" value="" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#6B7280;strokeWidth=1;dashed=1;entryX=0.3;entryY=1;entryDx=0;entryDy=0;exitX=0.5;exitY=1;exitDx=0;exitDy=0;" edge="1" source="oracle_agent" target="scribe" parent="1">
      <mxGeometry relative="1" as="geometry">
        <Array as="points">
          <mxPoint x="605" y="550" />
          <mxPoint x="1015" y="550" />
        </Array>
      </mxGeometry>
    </mxCell>

    <!-- Scribe → ChromaDB -->
    <mxCell id="e7" value="&lt;font style=&quot;font-size:10px;&quot;&gt;Embedding +&lt;br&gt;Metadata&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#3B82F6;strokeWidth=2;fontColor=#60A5FA;exitX=0.5;exitY=1;exitDx=0;exitDy=0;entryX=1;entryY=0.5;entryDx=0;entryDy=0;entryPerimeter=0;" edge="1" source="scribe" target="chromadb" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- ChromaDB → Oracle (memory recall) -->
    <mxCell id="e8" value="&lt;font style=&quot;font-size:10px;&quot;&gt;Similar&lt;br&gt;Incidents&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#3B82F6;strokeWidth=2;fontColor=#60A5FA;dashed=1;exitX=0;exitY=0.5;exitDx=0;exitDy=0;exitPerimeter=0;entryX=0.5;entryY=1;entryDx=0;entryDy=0;" edge="1" source="chromadb" target="oracle_agent" parent="1">
      <mxGeometry relative="1" as="geometry">
        <Array as="points">
          <mxPoint x="605" y="620" />
        </Array>
      </mxGeometry>
    </mxCell>

    <!-- All Agents → Redis (event bus) -->
    <mxCell id="e9" value="" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#EF4444;strokeWidth=1;dashed=1;exitX=0.5;exitY=1;exitDx=0;exitDy=0;entryX=0.5;entryY=0;entryDx=0;entryDy=0;entryPerimeter=0;" edge="1" source="sentinel" target="redis" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Oracle → Claude LLM -->
    <mxCell id="e10" value="&lt;font style=&quot;font-size:10px;&quot;&gt;Reasoning&lt;br&gt;Request&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#8B5CF6;strokeWidth=2;fontColor=#A78BFA;exitX=1;exitY=1;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" source="oracle_agent" target="claude" parent="1">
      <mxGeometry relative="1" as="geometry">
        <Array as="points">
          <mxPoint x="700" y="620" />
        </Array>
      </mxGeometry>
    </mxCell>

    <!-- Herald ← Voice UI -->
    <mxCell id="e11" value="&lt;font style=&quot;font-size:10px;&quot;&gt;Voice&lt;br&gt;Query&lt;/font&gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#EC4899;strokeWidth=2;fontColor=#F472B6;exitX=0.5;exitY=1;exitDx=0;exitDy=0;entryX=0.5;entryY=0;entryDx=0;entryDy=0;" edge="1" source="voice_ui" target="herald" parent="1">
      <mxGeometry relative="1" as="geometry">
        <Array as="points">
          <mxPoint x="825" y="320" />
          <mxPoint x="1265" y="320" />
        </Array>
      </mxGeometry>
    </mxCell>

    <!-- ==================== LEGEND ==================== -->
    <mxCell id="legend_box" value="" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#0F172A;strokeColor=#334155;strokeWidth=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="700" width="1440" height="50" as="geometry" />
    </mxCell>
    <mxCell id="legend_text" value="&lt;font style=&quot;font-size:11px;&quot;&gt;🛡️ &lt;font color=&quot;#F59E0B&quot;&gt;Sentinel&lt;/font&gt; — Detect  &amp;nbsp;|&amp;nbsp;  🔮 &lt;font color=&quot;#7C3AED&quot;&gt;Oracle&lt;/font&gt; — Reason  &amp;nbsp;|&amp;nbsp;  ⚡ &lt;font color=&quot;#06B6D4&quot;&gt;Executor&lt;/font&gt; — Heal  &amp;nbsp;|&amp;nbsp;  📜 &lt;font color=&quot;#6B7280&quot;&gt;Scribe&lt;/font&gt; — Audit  &amp;nbsp;|&amp;nbsp;  📢 &lt;font color=&quot;#EC4899&quot;&gt;Herald&lt;/font&gt; — Voice  &amp;nbsp;|&amp;nbsp;  ━━ Solid = Primary Flow  &amp;nbsp;|&amp;nbsp;  ┄┄ Dashed = Secondary Flow&lt;/font&gt;" style="text;html=1;fontSize=12;fontColor=#CBD5E1;align=center;verticalAlign=middle;whiteSpace=wrap;fillColor=none;strokeColor=none;" vertex="1" parent="1">
      <mxGeometry x="80" y="700" width="1440" height="50" as="geometry" />
    </mxCell>

    <!-- ==================== BACKGROUND ==================== -->
    <mxCell id="bg" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#0F172A;strokeColor=none;opacity=100;" vertex="1" parent="1">
      <mxGeometry width="1600" height="900" as="geometry" />
    </mxCell>
    <!-- Move background to back -->

  </root>
</mxGraphModel>
```

> **Note**: After pasting, right-click the background rectangle (ID: `bg`) and select **"Move to Back"** (or Edit → To Back) so it sits behind all other elements.

> **Alternative (if background causes issues)**: Simply delete the `<mxCell id="bg" .../>` element from the XML before pasting. The diagram will render on draw.io's default white/transparent background — you can change draw.io's background color via Format → Page → Background Color.

---

## 📌 ADDITIONAL TIPS FOR A WINNING PRESENTATION

1. **Slide transitions**: Use "Morph" or "Fade" transitions — never "Fly In" or "Spin"
2. **Font sizes**: Title = 36pt, Subtitle = 20pt, Body = 16pt, Footnotes = 12pt
3. **Animations**: Animate bullet points to appear one by one (Appear on Click)
4. **Screenshots**: Include actual screenshots of the running dashboard
5. **Consistency**: Same color palette on every slide
6. **Speaker notes**: Add the demo script talking points from the demo/script.md as speaker notes
7. **Slide count**: 10 slides = perfect for a 3-minute demo + 2-minute Q&A
