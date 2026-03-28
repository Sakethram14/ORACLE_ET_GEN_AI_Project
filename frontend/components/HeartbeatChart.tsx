"use client";

import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import { TelemetryTick, BaselineInfo, ZScoreData } from "@/hooks/useWebSocket";

interface HeartbeatChartProps {
  telemetry: TelemetryTick[];
  baseline: BaselineInfo | null;
  zScores: ZScoreData | null;
  anomaly: any;
}

const METRIC_CONFIG = [
  {
    key: "vendor_latency_ms",
    label: "Vendor Latency",
    unit: "ms",
    color: "#7C3AED",
    anomalyColor: "#EF4444",
  },
  {
    key: "approval_time_hrs",
    label: "Approval Time",
    unit: "hrs",
    color: "#06B6D4",
    anomalyColor: "#F59E0B",
  },
  {
    key: "budget_burn_rate",
    label: "Budget Burn",
    unit: "ratio",
    color: "#EC4899",
    anomalyColor: "#EF4444",
  },
];

export default function HeartbeatChart({
  telemetry,
  baseline,
  zScores,
  anomaly,
}: HeartbeatChartProps) {
  const isAnomaly = zScores?.breaching || false;
  const maxZ = zScores?.max_z || 0;

  // Normalized chart data for multi-axis display
  const chartData = useMemo(() => {
    return telemetry.map((t) => ({
      tick: t.tick,
      vendor_latency_ms: t.vendor_latency_ms,
      approval_time_hrs: t.approval_time_hrs,
      budget_burn_rate: t.budget_burn_rate,
      is_anomaly: t.is_anomaly,
    }));
  }, [telemetry]);

  const borderColor = isAnomaly
    ? maxZ > 3
      ? "var(--red)"
      : "var(--amber)"
    : "var(--border)";

  return (
    <motion.div
      className="glass-card p-4 chart-area"
      animate={{
        borderColor,
        boxShadow: isAnomaly
          ? `0 0 30px ${maxZ > 3 ? "rgba(239,68,68,0.3)" : "rgba(245,158,11,0.2)"}`
          : "none",
      }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Process Heartbeat
          </h2>
          {isAnomaly && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: maxZ > 3 ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)",
                color: maxZ > 3 ? "var(--red)" : "var(--amber)",
              }}
            >
              ⚠ ANOMALY — {maxZ.toFixed(1)}σ
            </motion.span>
          )}
        </div>

        {/* Adaptive Baseline labels */}
        {baseline && (
          <div className="flex gap-4">
            {METRIC_CONFIG.map((m) => {
              const bl = baseline[m.key];
              if (!bl) return null;
              return (
                <div key={m.key} className="text-[10px] mono" style={{ color: m.color }}>
                  <span className="opacity-60">{m.label}: </span>
                  μ={bl.mean.toFixed(1)} ± σ={bl.std.toFixed(1)}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mb-2">
        {METRIC_CONFIG.map((m) => (
          <div key={m.key} className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded" style={{ backgroundColor: m.color }} />
            <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
              {m.label} ({m.unit})
            </span>
          </div>
        ))}
      </div>

      {/* Charts — one per metric for clarity */}
      <div className="space-y-2">
        {METRIC_CONFIG.map((m) => {
          const bl = baseline?.[m.key];
          return (
            <div key={m.key} className="h-[100px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="tick"
                    tick={{ fontSize: 9, fill: "#6B7280" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: "#6B7280" }}
                    axisLine={false}
                    tickLine={false}
                    width={50}
                    domain={["auto", "auto"]}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,10,15,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      fontSize: "11px",
                      color: "#F1F1F6",
                    }}
                    labelFormatter={(v) => `T+${v}s`}
                  />

                  {/* Baseline reference lines */}
                  {bl && (
                    <>
                      <ReferenceArea
                        y1={bl.lower}
                        y2={bl.upper}
                        fill={`${m.color}10`}
                        stroke={`${m.color}30`}
                        strokeDasharray="4 4"
                      />
                      <ReferenceLine
                        y={bl.mean}
                        stroke={`${m.color}40`}
                        strokeDasharray="3 3"
                        strokeWidth={1}
                      />
                    </>
                  )}

                  <Line
                    type="monotone"
                    dataKey={m.key}
                    stroke={isAnomaly ? m.anomalyColor : m.color}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: isAnomaly ? m.anomalyColor : m.color }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
