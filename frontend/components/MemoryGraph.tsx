"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MemoryItem } from "@/hooks/useWebSocket";

interface MemoryGraphProps {
  memoryItems: MemoryItem[];
  anomalyActive: boolean;
}

interface GraphNode {
  id: string;
  summary: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  highlighted: boolean;
  days_ago: number;
  similarity: number;
  final_score: number;
  outcome: string;
}

interface GraphEdge {
  source: string;
  target: string;
  similarity: number;
}

// Seed nodes for the memory graph (pre-existing incidents)
const SEED_NODES = [
  { id: "INC-2024-001", summary: "Vendor latency spike — Q3 rerouting", days_ago: 7, outcome: "success", similarity: 0.85 },
  { id: "INC-2024-002", summary: "Approval time drift — manager escalation", days_ago: 14, outcome: "success", similarity: 0.72 },
  { id: "INC-2024-003", summary: "Budget burn anomaly — window extension", days_ago: 21, outcome: "partial", similarity: 0.65 },
  { id: "INC-2024-004", summary: "Multi-metric anomaly — composite fix", days_ago: 3, outcome: "success", similarity: 0.91 },
  { id: "INC-2024-005", summary: "False positive — maintenance window", days_ago: 30, outcome: "false_positive", similarity: 0.45 },
];

const OUTCOME_COLORS: Record<string, string> = {
  success: "#10B981",
  partial: "#F59E0B",
  failure: "#EF4444",
  false_positive: "#6B7280",
  pending: "#7C3AED",
};

export default function MemoryGraph({ memoryItems, anomalyActive }: MemoryGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<GraphNode[]>([]);
  const edgesRef = useRef<GraphEdge[]>([]);
  const animRef = useRef<number>(0);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);

  // Initialize nodes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w * 2;
    canvas.height = h * 2;

    const nodes: GraphNode[] = SEED_NODES.map((s, i) => {
      const angle = (i / SEED_NODES.length) * Math.PI * 2;
      const r = Math.min(w, h) * 0.3;
      return {
        id: s.id,
        summary: s.summary,
        x: w / 2 + Math.cos(angle) * r + (Math.random() - 0.5) * 30,
        y: h / 2 + Math.sin(angle) * r + (Math.random() - 0.5) * 30,
        vx: 0,
        vy: 0,
        radius: 10 + s.similarity * 8,
        color: OUTCOME_COLORS[s.outcome] || "#6B7280",
        highlighted: false,
        days_ago: s.days_ago,
        similarity: s.similarity,
        final_score: 0,
        outcome: s.outcome,
      };
    });

    // Create edges where similarity > 0.7
    const edges: GraphEdge[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const simI = nodes[i].similarity;
        const simJ = nodes[j].similarity;
        const edgeSim = (simI + simJ) / 2;
        if (edgeSim > 0.6) {
          edges.push({
            source: nodes[i].id,
            target: nodes[j].id,
            similarity: edgeSim,
          });
        }
      }
    }

    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, []);

  // Highlight retrieved memory items
  useEffect(() => {
    if (memoryItems.length > 0) {
      const retrievedIds = new Set(memoryItems.map((m) => m.id));
      nodesRef.current = nodesRef.current.map((n) => ({
        ...n,
        highlighted: retrievedIds.has(n.id),
        final_score: memoryItems.find((m) => m.id === n.id)?.final_score || n.final_score,
      }));
    }
  }, [memoryItems]);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let time = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.scale(2, 2);

      const nodes = nodesRef.current;
      const edges = edgesRef.current;
      const dw = w / 2;
      const dh = h / 2;

      // Simple force simulation
      for (const node of nodes) {
        // Center gravity
        node.vx += (dw / 2 - node.x) * 0.001;
        node.vy += (dh / 2 - node.y) * 0.001;

        // Repulsion between nodes
        for (const other of nodes) {
          if (node.id === other.id) continue;
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 80) {
            const force = (80 - dist) * 0.02;
            node.vx += (dx / dist) * force;
            node.vy += (dy / dist) * force;
          }
        }

        // Edge attraction
        for (const edge of edges) {
          let other: GraphNode | undefined;
          if (edge.source === node.id) {
            other = nodes.find((n) => n.id === edge.target);
          } else if (edge.target === node.id) {
            other = nodes.find((n) => n.id === edge.source);
          }
          if (other) {
            const dx = other.x - node.x;
            const dy = other.y - node.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            node.vx += dx * 0.001;
            node.vy += dy * 0.001;
          }
        }

        // Damping
        node.vx *= 0.9;
        node.vy *= 0.9;

        // Update position
        node.x += node.vx;
        node.y += node.vy;

        // Bounds
        node.x = Math.max(20, Math.min(dw - 20, node.x));
        node.y = Math.max(20, Math.min(dh - 20, node.y));
      }

      // Draw edges
      for (const edge of edges) {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (!sourceNode || !targetNode) continue;

        const bothHighlighted = sourceNode.highlighted && targetNode.highlighted;

        ctx.beginPath();
        ctx.moveTo(sourceNode.x, sourceNode.y);
        ctx.lineTo(targetNode.x, targetNode.y);
        ctx.strokeStyle = bothHighlighted
          ? `rgba(124, 58, 237, ${0.5 + Math.sin(time * 3) * 0.2})`
          : `rgba(255, 255, 255, ${edge.similarity * 0.12})`;
        ctx.lineWidth = bothHighlighted ? 2 : 1;
        if (bothHighlighted) {
          ctx.shadowColor = "#7C3AED";
          ctx.shadowBlur = 8;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Draw nodes
      for (const node of nodes) {
        const breath = 1 + Math.sin(time * 2 + node.x * 0.01) * 0.05;
        const r = node.radius * breath;

        // Glow for highlighted
        if (node.highlighted) {
          const glowPulse = 0.3 + Math.sin(time * 4) * 0.15;
          ctx.beginPath();
          ctx.arc(node.x, node.y, r * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(124, 58, 237, ${glowPulse})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(node.x, node.y, r * 1.4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(124, 58, 237, 0.6)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);

        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r);
        gradient.addColorStop(0, node.color);
        gradient.addColorStop(1, `${node.color}80`);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Node border
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = node.highlighted
          ? `rgba(124, 58, 237, 0.8)`
          : `rgba(255, 255, 255, 0.15)`;
        ctx.lineWidth = node.highlighted ? 2 : 1;
        ctx.stroke();

        // Label
        ctx.font = "8px Inter, sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.textAlign = "center";
        ctx.fillText(node.id, node.x, node.y + r + 12);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      time += 0.016;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div className="glass-card p-4 flex flex-col" style={{ minHeight: "280px" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">🧠</span>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Memory Graph
          </h2>
        </div>
        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
          Cosine similarity &gt; 0.7 linked
        </span>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative rounded-lg overflow-hidden" style={{ background: "var(--bg-primary)", minHeight: "200px" }}>
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ minHeight: "200px" }}
        />
      </div>

      {/* Retrieved memories */}
      {memoryItems.length > 0 && (
        <div className="mt-3">
          <p className="text-[10px] uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
            Context from Memory
          </p>
          <div className="space-y-1.5">
            {memoryItems.slice(0, 3).map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-2 p-2 rounded-lg"
                style={{
                  background: "var(--bg-tertiary)",
                  borderLeft: `2px solid ${OUTCOME_COLORS[item.outcome] || "#6B7280"}`,
                }}
              >
                <div className="flex-1">
                  <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {item.summary}
                  </p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[9px] mono" style={{ color: "var(--purple-light)" }}>
                      score: {item.final_score.toFixed(3)}
                    </span>
                    <span className="text-[9px] mono" style={{ color: "var(--text-muted)" }}>
                      sim: {item.similarity.toFixed(3)}
                    </span>
                    <span className="text-[9px] mono" style={{ color: "var(--text-muted)" }}>
                      {item.days_ago}d ago
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
