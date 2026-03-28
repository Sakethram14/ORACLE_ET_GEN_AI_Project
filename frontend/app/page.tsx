"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWebSocket } from "@/hooks/useWebSocket";
import AgentStatusBar from "@/components/AgentStatusBar";
import MetricCards from "@/components/MetricCards";
import HeartbeatChart from "@/components/HeartbeatChart";
import CounterfactualTriptych from "@/components/CounterfactualTriptych";
import AuditRail from "@/components/AuditRail";
import MemoryGraph from "@/components/MemoryGraph";
import VoiceOverlay from "@/components/VoiceOverlay";

export default function Dashboard() {
  const {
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
  } = useWebSocket("ws://localhost:8000/ws");

  const anomalyActive = !!anomaly && !systemRestored;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Agent Status Bar */}
      <AgentStatusBar statuses={agentStatuses} connected={connected} />

      {/* Banners */}
      <AnimatePresence>
        {baselineLearned && !anomaly && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-4 mt-3"
          >
            <div className="banner flex items-center justify-center gap-2">
              <span className="text-sm">✅</span>
              <span className="text-sm font-medium" style={{ color: "var(--purple)" }}>
                Adaptive Baseline Learned
              </span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                — Statistical model active, no hardcoded rules
              </span>
            </div>
          </motion.div>
        )}

        {systemRestored && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-4 mt-3"
          >
            <div className="banner flex items-center justify-center gap-2"
              style={{ borderColor: "rgba(16,185,129,0.4)" }}>
              <span className="text-sm">🎉</span>
              <span className="text-sm font-medium" style={{ color: "var(--green)" }}>
                System Restored
              </span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                — SLA breach probability reduced from 87% to {slaBreachProb}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Row 1: Metric Cards */}
        <MetricCards
          slaBreachProb={slaBreachProb}
          anomalyActive={anomalyActive}
          resolution={resolution}
          baselineLearned={baselineLearned}
        />

        {/* Row 2: Heartbeat Chart (full width left) */}
        <HeartbeatChart
          telemetry={telemetry}
          baseline={baseline}
          zScores={zScores}
          anomaly={anomaly}
        />

        {/* Audit Rail (right sidebar, spans rows 2-3) */}
        <AuditRail entries={auditEntries} />

        {/* Row 3: Counterfactual + Memory */}
        <div className="middle-section">
          {/* Left: Counterfactual paths or waiting state */}
          <div className="flex flex-col gap-3">
            {paths.length > 0 || reasoning ? (
              <CounterfactualTriptych
                paths={paths}
                reasoning={reasoning}
                reasoningComplete={reasoningComplete}
                pathApproved={pathApproved}
                onApprove={approvePath}
              />
            ) : (
              <div className="glass-card p-6 flex items-center justify-center" style={{ minHeight: "200px" }}>
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                    className="text-3xl mb-3 inline-block"
                  >
                    🔮
                  </motion.div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                    Counterfactual Engine
                  </p>
                  <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                    {anomaly
                      ? "Generating healing paths..."
                      : "Awaiting anomaly detection to generate resolution paths"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Memory Graph */}
          <MemoryGraph
            memoryItems={memoryItems}
            anomalyActive={anomalyActive}
          />
        </div>
      </div>

      {/* Voice Overlay */}
      <VoiceOverlay
        heraldBriefing={heraldBriefing}
        onVoiceCommand={sendVoiceCommand}
        onRequestBriefing={requestBriefing}
      />
    </div>
  );
}
