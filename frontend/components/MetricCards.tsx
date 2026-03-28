"use client";

import React from "react";
import { motion } from "framer-motion";

interface MetricCardsProps {
  slaBreachProb: number;
  anomalyActive: boolean;
  resolution: any;
  baselineLearned: boolean;
}

const STATIC_METRICS = [
  {
    label: "Avg. Time Lost",
    value: "31 hrs",
    unit: "/month",
    detail: "Meeting-equivalent lost per employee to manual follow-up",
    icon: "⏱️",
  },
  {
    label: "Value Reclaimed",
    value: "₹3,250",
    unit: "/yr",
    detail: "Per employee at median Indian enterprise salary",
    icon: "💰",
  },
  {
    label: "Mean Resolution Time",
    value: "8.3 min",
    unit: "",
    detail: "ORACLE vs 2–4 hrs manual",
    icon: "⚡",
    comparison: "2–4 hrs manual",
  },
];

export default function MetricCards({
  slaBreachProb,
  anomalyActive,
  resolution,
  baselineLearned,
}: MetricCardsProps) {
  const slaStatus = slaBreachProb > 50 ? "critical" : slaBreachProb > 20 ? "warning" : "normal";

  return (
    <div className="metric-row flex gap-4 overflow-x-auto pb-1">
      {/* SLA Breach Probability — dynamic */}
      <motion.div
        className={`glass-card metric-card-${slaStatus} flex-1 min-w-[200px] p-4`}
        animate={{
          borderColor:
            slaStatus === "critical"
              ? "rgba(239,68,68,0.6)"
              : slaStatus === "warning"
              ? "rgba(245,158,11,0.4)"
              : "rgba(16,185,129,0.4)",
        }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              SLA Breach Risk
            </p>
            <div className="flex items-baseline gap-1">
              <motion.span
                className="text-3xl font-bold mono"
                style={{
                  color:
                    slaStatus === "critical"
                      ? "var(--red)"
                      : slaStatus === "warning"
                      ? "var(--amber)"
                      : "var(--green)",
                }}
                key={slaBreachProb}
                initial={{ scale: 1.2, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {slaBreachProb}%
              </motion.span>
              {resolution && (
                <span className="text-xs ml-2 px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(16,185,129,0.15)', color: 'var(--green)' }}>
                  ↓ from 87%
                </span>
              )}
            </div>
            <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
              {slaStatus === "critical"
                ? "CRITICAL — Immediate action required"
                : slaStatus === "warning"
                ? "Elevated — Monitoring closely"
                : "Normal operating range"}
            </p>
          </div>
          <span className="text-2xl">🎯</span>
        </div>
        {/* SLA mini bar */}
        <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${slaBreachProb}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{
              background:
                slaStatus === "critical"
                  ? "linear-gradient(90deg, var(--amber), var(--red))"
                  : slaStatus === "warning"
                  ? "linear-gradient(90deg, var(--green), var(--amber))"
                  : "var(--green)",
            }}
          />
        </div>
      </motion.div>

      {/* Static metrics */}
      {STATIC_METRICS.map((m, i) => (
        <motion.div
          key={m.label}
          className="glass-card metric-card-normal flex-1 min-w-[180px] p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                {m.label}
              </p>
              <div className="flex items-baseline gap-0.5">
                <span className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
                  {m.value}
                </span>
                <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {m.unit}
                </span>
              </div>
              <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
                {m.detail}
              </p>
              {m.comparison && (
                <span className="text-[10px] mt-1 inline-block px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--red)' }}>
                  vs {m.comparison}
                </span>
              )}
            </div>
            <span className="text-xl">{m.icon}</span>
          </div>
        </motion.div>
      ))}

      {/* Baseline status card */}
      <motion.div
        className={`glass-card flex-1 min-w-[160px] p-4 ${baselineLearned ? 'metric-card-normal' : ''}`}
        style={{ borderLeft: `3px solid ${baselineLearned ? 'var(--purple)' : 'var(--text-muted)'}` }}
      >
        <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
          Baseline Status
        </p>
        <div className="flex items-center gap-2">
          <motion.div
            className="w-3 h-3 rounded-full"
            animate={{
              backgroundColor: baselineLearned ? '#7C3AED' : '#6B7280',
              boxShadow: baselineLearned ? '0 0 10px rgba(124,58,237,0.6)' : 'none',
            }}
          />
          <span className="text-sm font-semibold" style={{ color: baselineLearned ? 'var(--purple)' : 'var(--text-secondary)' }}>
            {baselineLearned ? "Adaptive Baseline Learned" : "Learning..."}
          </span>
        </div>
        <p className="text-[11px] mt-2" style={{ color: "var(--text-secondary)" }}>
          {baselineLearned ? "Statistical model active — no hardcoded rules" : "Collecting initial 15 data points"}
        </p>
      </motion.div>
    </div>
  );
}
