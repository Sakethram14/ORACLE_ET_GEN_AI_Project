"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AgentStatuses } from "@/hooks/useWebSocket";

interface AgentStatusBarProps {
  statuses: AgentStatuses;
  connected: boolean;
}

const AGENTS = [
  { key: "sentinel", name: "Sentinel", color: "#F59E0B", icon: "🛡️" },
  { key: "oracle", name: "Oracle", color: "#7C3AED", icon: "🔮" },
  { key: "executor", name: "Executor", color: "#06B6D4", icon: "⚡" },
  { key: "scribe", name: "Scribe", color: "#6B7280", icon: "📜" },
  { key: "herald", name: "Herald", color: "#EC4899", icon: "📢" },
] as const;

export default function AgentStatusBar({ statuses, connected }: AgentStatusBarProps) {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b"
      style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm"
            style={{ background: 'linear-gradient(135deg, var(--purple), var(--purple-dark))' }}>
            O
          </div>
          {connected && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2"
              style={{ borderColor: 'var(--bg-secondary)' }} />
          )}
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
            ORACLE
          </h1>
          <p className="text-[10px] tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
            Multi-Agent Process Healing
          </p>
        </div>
      </div>

      {/* Agent Status Dots */}
      <div className="flex items-center gap-5">
        {AGENTS.map((agent) => {
          const status = statuses[agent.key as keyof AgentStatuses] || "idle";
          const isActive = status === "active" || status === "executing";

          return (
            <motion.div
              key={agent.key}
              className="flex items-center gap-2 cursor-pointer group"
              whileHover={{ scale: 1.05 }}
              title={`${agent.name}: ${status}`}
            >
              <div className="relative">
                <div
                  className="w-2 h-2 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: isActive ? agent.color : 'var(--text-muted)',
                    boxShadow: isActive ? `0 0 8px ${agent.color}` : 'none',
                  }}
                />
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 1 }}
                      animate={{ scale: 2, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: agent.color }}
                    />
                  )}
                </AnimatePresence>
              </div>
              <span className="text-xs font-medium transition-colors"
                style={{ color: isActive ? agent.color : 'var(--text-secondary)' }}>
                {agent.icon} {agent.name}
              </span>
              {isActive && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: `${agent.color}20`,
                    color: agent.color,
                  }}>
                  {status}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Connection status */}
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`} />
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {connected ? 'Live' : 'Reconnecting...'}
        </span>
      </div>
    </header>
  );
}
