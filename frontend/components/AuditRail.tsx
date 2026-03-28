"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AuditEntry } from "@/hooks/useWebSocket";

interface AuditRailProps {
  entries: AuditEntry[];
}

const AGENT_COLORS: Record<string, string> = {
  sentinel: "#F59E0B",
  oracle: "#7C3AED",
  executor: "#06B6D4",
  scribe: "#6B7280",
  herald: "#EC4899",
};

const AGENT_ICONS: Record<string, string> = {
  sentinel: "🛡️",
  oracle: "🔮",
  executor: "⚡",
  scribe: "📜",
  herald: "📢",
};

function TypewriterText({ text, speed = 30 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        setDone(true);
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      {!done && <span className="typewriter-cursor" />}
    </span>
  );
}

export default function AuditRail({ entries }: AuditRailProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  return (
    <div className="glass-card audit-rail p-4 flex flex-col" style={{ minHeight: "300px" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm">📋</span>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Audit Trail
          </h2>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full mono"
          style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
          {entries.length} entries
        </span>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto space-y-0 relative pr-1">
        {/* Vertical line */}
        {entries.length > 0 && (
          <div
            className="absolute left-[11px] top-2 bottom-2 w-px"
            style={{ backgroundColor: "var(--border)" }}
          />
        )}

        <AnimatePresence>
          {entries.map((entry, i) => {
            const color = AGENT_COLORS[entry.agent] || "#6B7280";
            const icon = AGENT_ICONS[entry.agent] || "📜";

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                className="relative pl-8 pb-4"
              >
                {/* Timeline dot */}
                <div
                  className="absolute left-[7px] top-1 w-[10px] h-[10px] rounded-full border-2 z-10"
                  style={{
                    borderColor: color,
                    backgroundColor: "var(--bg-secondary)",
                    boxShadow: `0 0 6px ${color}40`,
                  }}
                />

                {/* Card */}
                <div
                  className="rounded-lg p-3"
                  style={{
                    background: "var(--bg-tertiary)",
                    borderLeft: `2px solid ${color}`,
                  }}
                >
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs">{icon}</span>
                    <span className="text-[10px] font-semibold capitalize" style={{ color }}>
                      {entry.agent}
                    </span>
                    <span className="text-[10px] mono" style={{ color: "var(--text-muted)" }}>
                      {entry.time_str}
                    </span>
                  </div>

                  {/* Narrative with typewriter */}
                  <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {i === entries.length - 1 ? (
                      <TypewriterText text={entry.narrative} speed={25} />
                    ) : (
                      entry.narrative
                    )}
                  </p>

                  {/* Event type badge */}
                  <div className="mt-2">
                    <span
                      className="text-[9px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: `${color}15`,
                        color,
                      }}
                    >
                      {entry.event_type.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty state */}
        {entries.length === 0 && (
          <div className="flex items-center justify-center h-40">
            <div className="text-center">
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                No audit entries yet
              </p>
              <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                Events will appear here as agents respond
              </p>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
