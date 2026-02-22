"use client";

import { usePolling } from "@/lib/hooks";
import type { ServiceHealth, SignupData, ReferralData } from "@/lib/data";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export default function DashboardPage() {
  const { data: services } = usePolling<ServiceHealth[]>("/api/health", 5000);
  const { data: signups } = usePolling<SignupData[]>("/api/signups?days=14", 15000);
  const { data: referrals } = usePolling<ReferralData[]>("/api/referrals", 30000);

  const healthyCount = services?.filter((s) => s.status === "healthy").length ?? 0;
  const totalCount = services?.length ?? 0;
  const avgLatency = services ? Math.round(services.reduce((a, s) => a + s.latency, 0) / services.length) : 0;

  // Aggregate signups by date
  const signupsByDate = signups
    ? Object.values(
        signups.reduce<Record<string, { date: string; organic: number; referral: number; paid: number; social: number }>>(
          (acc, s) => {
            if (!acc[s.date]) acc[s.date] = { date: s.date, organic: 0, referral: 0, paid: 0, social: 0 };
            acc[s.date][s.source as keyof Omit<typeof acc[string], "date">] += s.count;
            return acc;
          },
          {}
        )
      )
    : [];

  const totalSignups = signups?.reduce((a, s) => a + s.count, 0) ?? 0;
  const totalReferralRevenue = referrals?.reduce((a, r) => a + r.revenue, 0) ?? 0;
  const topReferrer = referrals?.sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Dashboard</h2>
        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          Auto-refreshing every 5s
        </span>
      </div>

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
        <StatCard
          label="Services Healthy"
          value={`${healthyCount}/${totalCount}`}
          color={healthyCount === totalCount ? "var(--accent-green)" : "var(--accent-yellow)"}
        />
        <StatCard label="Avg Latency" value={`${avgLatency}ms`} color="var(--accent-blue)" />
        <StatCard label="Signups (14d)" value={totalSignups.toLocaleString()} color="var(--accent-purple)" />
        <StatCard
          label="Referral Revenue"
          value={`$${totalReferralRevenue.toLocaleString()}`}
          sub={topReferrer ? `Top: ${topReferrer.owner}` : undefined}
          color="var(--accent-green)"
        />
      </div>

      {/* Service health table */}
      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card-header">Service Health</div>
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Status</th>
              <th>Uptime</th>
              <th>Latency</th>
              <th>Error Rate</th>
            </tr>
          </thead>
          <tbody>
            {services?.map((s) => (
              <tr key={s.name}>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td><StatusBadge status={s.status} /></td>
                <td>{s.uptime}%</td>
                <td>{s.latency}ms</td>
                <td style={{ color: s.errorRate > 2 ? "var(--accent-red)" : "var(--text-secondary)" }}>
                  {s.errorRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <div className="card">
          <div className="card-header">User Signups (14 days)</div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={signupsByDate}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#8888a0" }} />
                <YAxis tick={{ fontSize: 10, fill: "#8888a0" }} />
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 8, fontSize: 12 }}
                />
                <Area type="monotone" dataKey="organic" stackId="1" stroke="#8b5cf6" fill="#8b5cf680" />
                <Area type="monotone" dataKey="referral" stackId="1" stroke="#22c55e" fill="#22c55e80" />
                <Area type="monotone" dataKey="paid" stackId="1" stroke="#3b82f6" fill="#3b82f680" />
                <Area type="monotone" dataKey="social" stackId="1" stroke="#eab308" fill="#eab30880" />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Top Referrers by Revenue</div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={referrals?.sort((a, b) => b.revenue - a.revenue).slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                <XAxis dataKey="owner" tick={{ fontSize: 10, fill: "#8888a0" }} />
                <YAxis tick={{ fontSize: 10, fill: "#8888a0" }} />
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="signups" fill="#22c55e80" radius={[4, 4, 0, 0]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
