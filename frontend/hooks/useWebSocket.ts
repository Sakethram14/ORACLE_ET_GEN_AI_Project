"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface TelemetryTick {
  tick: number;
  timestamp: number;
  vendor_latency_ms: number;
  approval_time_hrs: number;
  budget_burn_rate: number;
  is_anomaly: boolean;
  process_id: string;
  requester: string;
}

export interface BaselineInfo {
  [metric: string]: {
    mean: number;
    std: number;
    lower: number;
    upper: number;
  };
}

export interface CounterfactualPath {
  action: string;
  label: string;
  sla_risk_reduction: number;
  cost_delta_inr: number;
  eta_minutes: number;
  confidence: number;
  narrative: string;
  tool: string;
}

export interface AuditEntry {
  id: string;
  timestamp: number;
  time_str: string;
  event_type: string;
  narrative: string;
  agent: string;
}

export interface MemoryItem {
  id: string;
  summary: string;
  similarity: number;
  days_ago: number;
  recency_factor: number;
  final_score: number;
  outcome: string;
  process_id: string;
  resolution: string;
}

export interface AgentStatuses {
  sentinel: string;
  oracle: string;
  executor: string;
  scribe: string;
  herald: string;
}

export interface ZScoreData {
  z_scores: { [key: string]: number };
  max_z: number;
  threshold: number;
  tick: number;
  breaching: boolean;
}

export interface WSMessage {
  type: string;
  data: any;
}

export function useWebSocket(url: string = "ws://localhost:8000/ws") {
  const ws = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetryTick[]>([]);
  const [baseline, setBaseline] = useState<BaselineInfo | null>(null);
  const [baselineLearned, setBaselineLearned] = useState(false);
  const [zScores, setZScores] = useState<ZScoreData | null>(null);
  const [anomaly, setAnomaly] = useState<any>(null);
  const [paths, setPaths] = useState<CounterfactualPath[]>([]);
  const [reasoning, setReasoning] = useState("");
  const [reasoningComplete, setReasoningComplete] = useState(false);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [agentStatuses, setAgentStatuses] = useState<AgentStatuses>({
    sentinel: "idle",
    oracle: "idle",
    executor: "idle",
    scribe: "idle",
    herald: "idle",
  });
  const [memoryItems, setMemoryItems] = useState<MemoryItem[]>([]);
  const [heraldBriefing, setHeraldBriefing] = useState<string>("");
  const [resolution, setResolution] = useState<any>(null);
  const [pathApproved, setPathApproved] = useState(false);
  const [systemRestored, setSystemRestored] = useState(false);
  const [slaBreachProb, setSlaBreachProb] = useState(0);

  const connect = useCallback(() => {
    try {
      const socket = new WebSocket(url);

      socket.onopen = () => {
        setConnected(true);
        console.log("WebSocket connected");
      };

      socket.onclose = () => {
        setConnected(false);
        console.log("WebSocket disconnected, reconnecting in 3s...");
        setTimeout(connect, 3000);
      };

      socket.onerror = () => {
        socket.close();
      };

      socket.onmessage = (event) => {
        try {
          const msg: WSMessage = JSON.parse(event.data);
          handleMessage(msg);
        } catch (e) {
          console.error("Failed to parse WS message:", e);
        }
      };

      ws.current = socket;
    } catch {
      setTimeout(connect, 3000);
    }
  }, [url]);

  const handleMessage = useCallback((msg: WSMessage) => {
    switch (msg.type) {
      case "telemetry_tick":
        setTelemetry((prev) => {
          const next = [...prev, msg.data];
          return next.slice(-60); // 60-tick rolling window
        });
        break;

      case "baseline_learned":
        setBaselineLearned(true);
        setBaseline(msg.data);
        break;

      case "baseline_update":
        setBaseline(msg.data);
        break;

      case "z_scores":
        setZScores(msg.data);
        break;

      case "anomaly_detected":
        setAnomaly(msg.data);
        setSlaBreachProb(msg.data.sla_breach_probability || 87);
        break;

      case "oracle_reasoning_start":
        setReasoning("");
        setReasoningComplete(false);
        break;

      case "oracle_reasoning_chunk":
        setReasoning((prev) => prev + msg.data.text);
        break;

      case "oracle_reasoning_complete":
        setReasoningComplete(true);
        break;

      case "counterfactual_paths":
        setPaths(msg.data.paths || []);
        setSlaBreachProb(msg.data.sla_breach_probability || 87);
        break;

      case "path_approved":
        setPathApproved(true);
        break;

      case "executor_started":
        break;

      case "resolution_result":
        setResolution(msg.data);
        setSlaBreachProb(msg.data.sla_breach_probability || 14);
        break;

      case "audit_entry":
        setAuditEntries((prev) => [...prev, msg.data]);
        break;

      case "memory_context":
        if (msg.data.retrieved) {
          setMemoryItems(msg.data.retrieved);
        }
        break;

      case "agent_status":
        setAgentStatuses(msg.data);
        break;

      case "herald_briefing":
        setHeraldBriefing(msg.data.text);
        break;

      case "system_restored":
        setSystemRestored(true);
        setSlaBreachProb(msg.data.sla_breach_probability || 0);
        break;
    }
  }, []);

  const sendMessage = useCallback((msg: object) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(msg));
    }
  }, []);

  const approvePath = useCallback(
    (index: number) => {
      sendMessage({ type: "approve_path", path_index: index });
    },
    [sendMessage]
  );

  const requestBriefing = useCallback(() => {
    sendMessage({ type: "herald_briefing" });
  }, [sendMessage]);

  const sendVoiceCommand = useCallback(
    (text: string) => {
      sendMessage({ type: "voice_command", text });
    },
    [sendMessage]
  );

  useEffect(() => {
    connect();
    return () => {
      ws.current?.close();
    };
  }, [connect]);

  return {
    connected,
    telemetry,
    baseline,
    baselineLearned,
    zScores,
    anomaly,
    paths,
    reasoning,
    reasoningComplete,
    auditEntries,
    agentStatuses,
    memoryItems,
    heraldBriefing,
    resolution,
    pathApproved,
    systemRestored,
    slaBreachProb,
    approvePath,
    requestBriefing,
    sendVoiceCommand,
    sendMessage,
  };
}
