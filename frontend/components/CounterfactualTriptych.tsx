"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CounterfactualPath } from "@/hooks/useWebSocket";

interface CounterfactualTriptychProps {
  paths: CounterfactualPath[];
  reasoning: string;
  reasoningComplete: boolean;
  pathApproved: boolean;
  onApprove: (index: number) => void;
}

function SLAGauge({ value, color }: { value: number; color: string }) {
  const radius = 40;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width="100" height="60" viewBox="0 0 100 60" className="mx-auto">
      {/* Background arc */}
      <path
        d="M 10 55 A 40 40 0 0 1 90 55"
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Value arc */}
      <motion.path
        d="M 10 55 A 40 40 0 0 1 90 55"
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        style={{ filter: `drop-shadow(0 0 6px ${color}50)` }}
      />
      {/* Value text */}
      <text
        x="50"
        y="48"
        textAnchor="middle"
        fill={color}
        fontSize="16"
        fontWeight="700"
        fontFamily="'JetBrains Mono', monospace"
      >
        {value}%
      </text>
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fill="#6B7280"
        fontSize="8"
        fontFamily="'Inter', sans-serif"
      >
        SLA REDUCTION
      </text>
    </svg>
  );
}

const LABEL_COLORS: Record<string, string> = {
  Conservative: "#10B981",
  Moderate: "#F59E0B",
  Aggressive: "#EF4444",
};

const LABEL_ICONS: Record<string, string> = {
  Conservative: "🛡️",
  Moderate: "⚖️",
  Aggressive: "🚀",
};

export default function CounterfactualTriptych({
  paths,
  reasoning,
  reasoningComplete,
  pathApproved,
  onApprove,
}: CounterfactualTriptychProps) {
  const [approvedIndex, setApprovedIndex] = useState<number | null>(null);
  const [displayedReasoning, setDisplayedReasoning] = useState("");

  // Typewriter effect for reasoning
  useEffect(() => {
    setDisplayedReasoning(reasoning);
  }, [reasoning]);

  if (paths.length === 0 && !reasoning) return null;

  const handleApprove = (index: number) => {
    if (pathApproved || approvedIndex !== null) return;
    setApprovedIndex(index);
    onApprove(index);
  };

  return (
    <div className="space-y-3">
      {/* Reasoning stream */}
      {reasoning && !reasoningComplete && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
          style={{ borderLeft: "3px solid var(--oracle)" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm">🔮</span>
            <span className="text-xs font-semibold" style={{ color: "var(--oracle)" }}>
              Oracle Reasoning...
            </span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="text-xs"
              style={{ color: "var(--oracle)" }}
            >
              ●
            </motion.span>
          </div>
          <p
            className="text-xs leading-relaxed mono typewriter-cursor"
            style={{ color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}
          >
            {displayedReasoning}
          </p>
        </motion.div>
      )}

      {/* Path cards */}
      <AnimatePresence>
        {paths.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {paths.map((path, i) => {
              const color = LABEL_COLORS[path.label] || "#7C3AED";
              const icon = LABEL_ICONS[path.label] || "🔮";
              const isApproved = approvedIndex === i;
              const isDisabled = pathApproved && !isApproved;

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{
                    opacity: isDisabled ? 0.4 : 1,
                    y: 0,
                    scale: isApproved ? 1.02 : 1,
                  }}
                  transition={{ delay: i * 0.12, type: "spring", stiffness: 200 }}
                  className="glass-card p-4 flex flex-col"
                  style={{
                    borderTop: `3px solid ${color}`,
                    boxShadow: isApproved ? `0 0 20px ${color}30` : "none",
                  }}
                >
                  {/* Label */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{icon}</span>
                      <span className="text-sm font-bold" style={{ color }}>
                        {path.label}
                      </span>
                    </div>
                    {isApproved && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${color}20`, color }}
                      >
                        ✓ APPROVED
                      </motion.span>
                    )}
                  </div>

                  {/* SLA Gauge */}
                  <SLAGauge value={path.sla_risk_reduction} color={color} />

                  {/* Action */}
                  <p className="text-xs mt-3 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {path.action}
                  </p>

                  {/* Chips */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span
                      className="text-[10px] font-medium px-2 py-1 rounded-md mono"
                      style={{
                        backgroundColor: "var(--bg-tertiary)",
                        color:
                          path.cost_delta_inr === 0
                            ? "var(--green)"
                            : path.cost_delta_inr > 5000
                            ? "var(--red)"
                            : "var(--amber)",
                      }}
                    >
                      ₹{path.cost_delta_inr.toLocaleString("en-IN")}
                    </span>
                    <span
                      className="text-[10px] font-medium px-2 py-1 rounded-md mono"
                      style={{ backgroundColor: "var(--bg-tertiary)", color: "var(--text-secondary)" }}
                    >
                      ⏱ {path.eta_minutes} min
                    </span>
                    <span
                      className="text-[10px] font-medium px-2 py-1 rounded-md mono"
                      style={{ backgroundColor: "var(--bg-tertiary)", color: "var(--purple-light)" }}
                    >
                      {(path.confidence * 100).toFixed(0)}% conf
                    </span>
                  </div>

                  {/* Narrative */}
                  <p className="text-[11px] mt-3 leading-relaxed italic" style={{ color: "var(--text-muted)" }}>
                    {path.narrative}
                  </p>

                  {/* Confirm button */}
                  <div className="mt-auto pt-3">
                    <button
                      className="confirm-btn w-full"
                      onClick={() => handleApprove(i)}
                      disabled={pathApproved || approvedIndex !== null}
                      style={{
                        background: isDisabled
                          ? "var(--bg-tertiary)"
                          : `linear-gradient(135deg, ${color}, ${color}CC)`,
                      }}
                    >
                      {isApproved ? "✓ Approved" : isDisabled ? "—" : `Approve — ${path.label}`}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
