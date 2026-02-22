"use client";

import { useState } from "react";
import { usePolling } from "@/lib/hooks";
import type { Alert } from "@/lib/data";
import StatCard from "@/components/StatCard";
import { AlertTriangle, AlertCircle, Info, Check } from "lucide-react";

const severityIcon = {
  critical: AlertTriangle,
  warning: AlertCircle,
  info: Info,
};

const severityColor = {
  critical: "var(--accent-red)",
  warning: "var(--accent-yellow)",
  info: "var(--accent-blue)",
};

export default function AlertsPage() {
  const { data: alerts, refetch } = usePolling<Alert[]>("/api/alerts", 10000);
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");
  const [acknowledged, setAcknowledged] = useState<Set<string>>(new Set());

  const filtered = alerts?.filter((a) => {
    if (filter !== "all" && a.severity !== filter) return false;
    return true;
  }) ?? [];

  const criticalCount = alerts?.filter((a) => a.severity === "critical").length ?? 0;
  const warningCount = alerts?.filter((a) => a.severity === "warning").length ?? 0;
  const unackCount = alerts?.filter((a) => !a.acknowledged && !acknowledged.has(a.id)).length ?? 0;

  const handleAck = async (id: string) => {
    await fetch("/api/alerts", { method: "POST", body: JSON.stringify({ id }) });
    setAcknowledged((prev) => new Set([...prev, id]));
  };

  const handleAckAll = async () => {
    const ids = filtered.filter((a) => !a.acknowledged && !acknowledged.has(a.id)).map((a) => a.id);
    await fetch("/api/alerts", { method: "POST", body: JSON.stringify({ ids }) });
    setAcknowledged((prev) => new Set([...prev, ...ids]));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Alerts</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-outline" onClick={handleAckAll}>
            Acknowledge All
          </button>
          <button className="btn btn-outline" onClick={refetch}>
            Refresh
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
        <StatCard label="Critical" value={String(criticalCount)} color="var(--accent-red)" />
        <StatCard label="Warnings" value={String(warningCount)} color="var(--accent-yellow)" />
        <StatCard label="Unacknowledged" value={String(unackCount)} color="var(--accent-purple)" />
      </div>

      {/* Filter chips */}
      <div style={{ display: "flex", gap: 8, marginBottom: "1rem" }}>
        {(["all", "critical", "warning", "info"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={filter === f ? "btn btn-primary" : "btn btn-outline"}
            style={{ textTransform: "capitalize" }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((alert) => {
          const Icon = severityIcon[alert.severity];
          const isAcked = alert.acknowledged || acknowledged.has(alert.id);
          return (
            <div
              key={alert.id}
              className="card"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                opacity: isAcked ? 0.5 : 1,
                borderLeftWidth: 3,
                borderLeftColor: severityColor[alert.severity],
              }}
            >
              <Icon size={20} style={{ color: severityColor[alert.severity], flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{alert.message}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 2 }}>
                  {alert.service} &middot; {new Date(alert.timestamp).toLocaleString()}
                </div>
              </div>
              <span
                className={`badge badge-${alert.severity === "critical" ? "down" : alert.severity === "warning" ? "degraded" : "healthy"}`}
              >
                {alert.severity}
              </span>
              {!isAcked && (
                <button
                  className="btn btn-outline"
                  style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                  onClick={() => handleAck(alert.id)}
                >
                  <Check size={14} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
