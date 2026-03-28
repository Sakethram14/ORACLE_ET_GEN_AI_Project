# ORACLE — User Manual

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [How to Start the Demo](#how-to-start-the-demo)
3. [Dashboard Overview](#dashboard-overview)
4. [The Demo Flow (Step by Step)](#the-demo-flow)
5. [User Interactions](#user-interactions)
6. [Every Component Explained](#every-component-explained)
7. [Restarting the Demo](#restarting-the-demo)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

You need these installed on your machine:
- **Python 3.10+** — [python.org/downloads](https://python.org/downloads)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **A modern browser** — Chrome or Edge recommended (for voice features)

Python packages (install once):
```bash
pip install fastapi uvicorn websockets redis chromadb anthropic python-dotenv numpy pydantic
```

---

## How to Start the Demo

You need **2 terminals** open side by side.

### Terminal 1 — Start the Backend (Python server)
```bash
cd backend
python main.py
```
You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Started server process [xxxxx]
```

### Terminal 2 — Start the Frontend (Next.js web app)
```bash
cd frontend
npm install       ← only needed the first time
npm run dev
```
You should see:
```
▲ Next.js 14.1.0
- Local: http://localhost:3000
```

### Open the Dashboard
Open your browser and go to: **http://localhost:3000**

> **Check:** The top-right corner should show a green dot with **"Live"**. If it says "Reconnecting...", stop the backend (Ctrl+C) and run `python main.py` again.

---

## Dashboard Overview

When you open the dashboard, here's what each section is:

```
┌─────────────────────────────────────────────────────────────┐
│  ORACLE header    [agent status dots]           [Live/Reconnecting] │
├─────────────────────────────────────────────────────────────┤
│  [SLA Risk] [31 hrs] [₹3,250] [8.3 min] [Baseline Status]  │  ← Metric Cards
├────────────────────────────────────┬────────────────────────┤
│                                    │                        │
│     Process Heartbeat Chart        │     Audit Trail        │
│     (3 colored lines)              │     (text timeline)    │
│                                    │                        │
├──────────────────┬─────────────────┤                        │
│  Counterfactual  │  Memory Graph   │                        │
│  Engine / Cards  │  (node diagram) │                        │
└──────────────────┴─────────────────┴────────────────────────┘
                                                    [🎤 mic button]
```

---

## The Demo Flow

The demo runs **automatically** over ~90 seconds. Here's exactly what happens and what you should do:

### Phase 1: Normal Streaming (T+0s to T+15s)
**What you see:**
- The **Heartbeat Chart** shows 3 lines streaming data:
  - 🟣 Purple = Vendor Latency (~2400ms)
  - 🔵 Cyan = Approval Time (~4.2 hrs)
  - 🩷 Pink = Budget Burn Rate (~0.82)
- All lines are smooth and flat — everything is normal
- **SLA Breach Risk** card shows **0%**
- All 5 agent dots in the header show "idle" (grey)

**Your input:** None — just watch

---

### Phase 2: Baseline Learned (T+15s)
**What you see:**
- A purple banner appears: **"✅ Adaptive Baseline Learned"**
- The Baseline Status card changes to "Adaptive Baseline Learned" with a purple glow
- On the chart, you'll see faint colored bands — these are the μ ± σ (mean ± standard deviation) bands

**What this means:** ORACLE has analyzed the first 15 data points and now knows what "normal" looks like. It will detect anything that deviates from this pattern.

**Your input:** None — just watch

---

### Phase 3: 💥 Anomaly Hits! (T+30s)
**What you see:**
- The chart lines **spike dramatically** — vendor latency jumps from ~2400ms to ~9600ms (4x!)
- Chart border turns **amber → red** with a glowing effect
- An **"⚠ ANOMALY — 3.1σ"** badge appears on the chart
- The **Sentinel** agent dot turns **yellow** and shows "active"
- **SLA Breach Risk** jumps to **87%** with a red progress bar
- An **Audit Trail entry** appears on the right — a paragraph describing what the Sentinel detected

**Your input:** None — just observe the anomaly detection

---

### Phase 4: Oracle Reasoning (T+38s)
**What you see:**
- The **Oracle** agent dot turns **purple** and shows "active"
- In the bottom-left, the Counterfactual Engine area starts showing:
  1. First: **"🔮 Oracle Reasoning..."** with a typewriter animation — you can read the AI's chain-of-thought as it thinks through the problem
  2. Then: **3 cards slide up** one after another:

| Card | Color | What it does | Cost | Time | SLA Reduction |
|------|-------|-------------|------|------|--------------|
| 🛡️ **Conservative** | Green | Reroute to backup vendor | ₹0 | 8 min | 73% |
| ⚖️ **Moderate** | Amber | Escalate to manager | ₹1,200 | 15 min | 61% |
| 🚀 **Aggressive** | Red | Emergency vendor + extend window | ₹8,500 | 3 min | 91% |

Each card has:
- **SLA Gauge** — a half-circle showing how much risk it removes
- **Cost badge** — ₹ amount
- **ETA chip** — estimated resolution time
- **Confidence %** — how confident the AI is
- **Narrative** — 2 sentences explaining the trade-off
- **Approve button** — this is where YOU step in

**Your input:** Read the 3 options and decide which one to pick

---

### Phase 5: ✅ YOU Approve a Path (T+50s)

**YOUR INPUT — click one of the 3 "Approve" buttons!**

> **Recommended for demo:** Click **"Approve — Conservative"** (the green one). It's the most dramatic because it costs ₹0 but still reduces risk by 73%.

**What happens after you click:**
- The card you chose highlights with a **"✓ APPROVED"** badge
- The other 2 cards fade out
- The **Executor** agent dot turns **cyan** and shows "executing"
- A new **Audit Trail entry** appears recording your approval

---

### Phase 6: Resolution (T+55s)
**What you see:**
- The **Executor** completes the mock resolution
- **SLA Breach Risk** animates down from **87% → 14%** (you can watch the number dropping)
- The SLA card turns from red to amber/green
- The percent shows **"↓ from 87%"** badge
- Another **Audit Trail entry** describes the resolution

**Your input:** None — watch the system heal itself

---

### Phase 7: Memory Updated (T+62s)
**What you see:**
- The **Scribe** agent writes a final narrative audit paragraph
- The **Memory Graph** adds a new node (the current incident) with a **purple glow**
- Below the graph, a **"Context from Memory"** section shows 3 similar past incidents with:
  - Similarity score (e.g., 0.847)
  - How many days ago it happened (e.g., "3d ago")

**Your input:** None — observe how the AI stores this incident for future reference

---

### Phase 8: System Restored (T+70s)
**What you see:**
- A green banner: **"🎉 System Restored — SLA breach probability reduced from 87% to X%"**
- All chart lines return to normal green levels
- All agent dots return to "idle"

---

### Phase 9: 🎤 Voice Demo (T+80s)

**YOUR INPUT:**
1. Click the **pink microphone button** (bottom-right corner of the screen)
2. Your browser will ask for microphone permission — **click Allow**
3. You'll see a **waveform visualization** (pink wave on black background)
4. Say one of these phrases:
   - **"What's burning today?"**
   - **"Status update"**
   - **"What happened?"**
5. The system will:
   - Show your **transcript** ("You said: ...")
   - The **Herald** agent activates
   - A **spoken briefing** plays through your speakers (3 sentences summarizing what happened)
6. Click **"✕ Close"** to dismiss the voice panel

> **Tip:** If speech synthesis doesn't work (some browsers are buggy), the text briefing still appears on screen — read it aloud yourself during the demo.

---

## User Interactions Summary

| When | What to do | Where to click |
|------|-----------|---------------|
| T+50s | Pick a healing path | One of the 3 "Approve" buttons |
| T+80s | Voice command | Pink mic button (bottom-right) |
| Anytime | Hover over agent dots | Header bar — shows agent status |
| Anytime | Scroll audit trail | Right sidebar — scroll to read entries |

**That's it!** Only 2 real interactions — approve a path and try the voice command. Everything else is automatic.

---

## Every Component Explained

### 1. Agent Status Bar (top header)
- Shows 5 dots: Sentinel (yellow), Oracle (purple), Executor (cyan), Scribe (grey), Herald (pink)
- Each dot shows "idle", "active", or "executing"
- Active dots glow and pulse

### 2. Metric Cards (below header)
- **SLA Breach Risk** — the key number, live-updating, 0-100%
- **31 hrs/month** — time lost to manual follow-up per employee
- **₹3,250/yr** — value ORACLE saves per employee
- **8.3 min** — ORACLE resolution time vs 2-4 hrs manual
- **Baseline Status** — shows if the adaptive model is ready

### 3. Heartbeat Chart (center-left)
- Real-time line chart with 3 metrics
- Shows baseline bands (μ ± σ) when baselines are learned
- Turns amber/red during anomaly with a Z-score badge
- 60-tick rolling window (shows last 60 seconds)

### 4. Counterfactual Triptych (bottom-left)
- Empty initially ("Awaiting anomaly detection")
- Shows reasoning animation when Oracle thinks
- Then displays 3 option cards with gauges and approve buttons

### 5. Audit Rail (right sidebar)
- Vertical timeline of events
- Each entry has an agent icon, timestamp, color-coded border
- The latest entry uses a typewriter animation
- Written in English prose, not JSON

### 6. Memory Graph (bottom-center)
- Shows past incidents as colored nodes
- Green = success, Amber = partial, Grey = false positive
- Nodes connected by lines if similarity > 0.7
- Retrieved memories glow purple when the Oracle queries them

### 7. Voice Overlay (bottom-right)
- Pink mic button — click to start listening
- Shows waveform while listening
- Shows transcript of what you said
- Shows and speaks the Herald's briefing response

---

## Restarting the Demo

The demo is a one-shot 90-second cycle. To run it again:

1. **Stop the backend:** Go to Terminal 1, press **Ctrl+C**
2. **Start it again:** Run `python main.py`
3. **Refresh the browser:** Go to http://localhost:3000 and press F5

The telemetry counter resets to T+0 and the full cycle replays.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Reconnecting..." in top-right | Stop backend (Ctrl+C), run `python main.py` again |
| Chart is empty | Wait 5-10 seconds for data to stream in |
| No sound from voice | Make sure browser volume is on; Chrome works best |
| Mic button doesn't respond | Allow microphone permission when browser asks |
| "Approve" button does nothing | You can only approve once per demo cycle |
| SLA number stuck at 0% | The anomaly hasn't fired yet — wait until T+30s |
| Backend crashes on startup | Run `pip install fastapi uvicorn websockets redis chromadb anthropic python-dotenv numpy pydantic` |
| Frontend won't start | Run `cd frontend && npm install` first |
