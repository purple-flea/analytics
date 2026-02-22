"use client";

import { usePolling } from "@/lib/hooks";
import type { PerformanceMetric } from "@/lib/data";
import StatCard from "@/components/StatCard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";

export default function PerformancePage() {
  const { data: metrics } = usePolling<PerformanceMetric[]>("/api/performance", 10000);

  const avgP50 = metrics ? Math.round(metrics.reduce((a, m) => a + m.p50, 0) / metrics.length) : 0;
  const avgP95 = metrics ? Math.round(metrics.reduce((a, m) => a + m.p95, 0) / metrics.length) : 0;
  const totalRPS = metrics ? Math.round(metrics.reduce((a, m) => a + m.rps, 0)) : 0;
  const avgError = metrics ? (metrics.reduce((a, m) => a + m.errorRate, 0) / metrics.length).toFixed(2) : "0";

  const sorted = metrics?.slice().sort((a, b) => b.p95 - a.p95) ?? [];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Performance Metrics</h2>
        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          Refreshing every 10s
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
        <StatCard label="Avg p50 Latency" value={`${avgP50}ms`} color="var(--accent-green)" />
        <StatCard label="Avg p95 Latency" value={`${avgP95}ms`} color="var(--accent-yellow)" />
        <StatCard label="Total RPS" value={totalRPS.toLocaleString()} color="var(--accent-blue)" />
        <StatCard label="Avg Error Rate" value={`${avgError}%`} color={Number(avgError) > 2 ? "var(--accent-red)" : "var(--accent-green)"} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
        <div className="card">
          <div className="card-header">Latency by Endpoint (p50 / p95 / p99)</div>
          <div style={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sorted} layout="vertical" margin={{ left: 140 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#8888a0" }} unit="ms" />
                <YAxis dataKey="endpoint" type="category" tick={{ fontSize: 9, fill: "#8888a0" }} width={130} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="p50" fill="#22c55e" name="p50" />
                <Bar dataKey="p95" fill="#eab308" name="p95" />
                <Bar dataKey="p99" fill="#ef4444" name="p99" />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">RPS vs Error Rate</div>
          <div style={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                <XAxis dataKey="rps" name="RPS" tick={{ fontSize: 10, fill: "#8888a0" }} />
                <YAxis dataKey="errorRate" name="Error %" tick={{ fontSize: 10, fill: "#8888a0" }} unit="%" />
                <ZAxis dataKey="p95" range={[40, 400]} name="p95 latency" />
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 8, fontSize: 12 }}
                  formatter={(value, name) => [name === "p95 latency" ? `${value}ms` : String(value), name]}
                />
                <Scatter data={metrics ?? []} fill="#8b5cf6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Endpoint Details</div>
        <table>
          <thead>
            <tr>
              <th>Endpoint</th>
              <th style={{ textAlign: "right" }}>p50</th>
              <th style={{ textAlign: "right" }}>p95</th>
              <th style={{ textAlign: "right" }}>p99</th>
              <th style={{ textAlign: "right" }}>RPS</th>
              <th style={{ textAlign: "right" }}>Error Rate</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((m) => (
              <tr key={m.endpoint}>
                <td style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{m.endpoint}</td>
                <td style={{ textAlign: "right" }}>{m.p50}ms</td>
                <td style={{ textAlign: "right", color: m.p95 > 200 ? "var(--accent-yellow)" : undefined }}>{m.p95}ms</td>
                <td style={{ textAlign: "right", color: m.p99 > 500 ? "var(--accent-red)" : undefined }}>{m.p99}ms</td>
                <td style={{ textAlign: "right" }}>{m.rps}</td>
                <td style={{ textAlign: "right", color: m.errorRate > 2 ? "var(--accent-red)" : "var(--text-secondary)" }}>
                  {m.errorRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
