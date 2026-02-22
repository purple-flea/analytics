"use client";

import { useState } from "react";
import { usePolling } from "@/lib/hooks";
import type { RevenueEntry } from "@/lib/data";
import StatCard from "@/components/StatCard";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#8b5cf6", "#3b82f6", "#22c55e"];

export default function RevenuePage() {
  const [days, setDays] = useState(30);
  const { data: revenue } = usePolling<RevenueEntry[]>(`/api/revenue?days=${days}`, 15000);

  const totals = revenue?.reduce(
    (acc, r) => ({
      houseEdge: acc.houseEdge + r.houseEdge,
      fees: acc.fees + r.fees,
      commissions: acc.commissions + r.commissions,
      total: acc.total + r.total,
    }),
    { houseEdge: 0, fees: 0, commissions: 0, total: 0 }
  ) ?? { houseEdge: 0, fees: 0, commissions: 0, total: 0 };

  const pieData = [
    { name: "House Edge", value: totals.houseEdge },
    { name: "Fees", value: totals.fees },
    { name: "Commissions", value: totals.commissions },
  ];

  const dailyAvg = revenue && revenue.length > 0 ? totals.total / revenue.length : 0;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Revenue Tracking</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {[7, 14, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={days === d ? "btn btn-primary" : "btn btn-outline"}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
        <StatCard label="Total Revenue" value={`$${Math.round(totals.total).toLocaleString()}`} color="var(--accent-green)" />
        <StatCard label="House Edge" value={`$${Math.round(totals.houseEdge).toLocaleString()}`} color="var(--accent-purple)" />
        <StatCard label="Fees Collected" value={`$${Math.round(totals.fees).toLocaleString()}`} color="var(--accent-blue)" />
        <StatCard
          label="Daily Avg"
          value={`$${Math.round(dailyAvg).toLocaleString()}`}
          sub={`Over ${days} days`}
          color="var(--accent-yellow)"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
        <div className="card">
          <div className="card-header">Revenue Over Time</div>
          <div style={{ height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenue ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#8888a0" }} />
                <YAxis tick={{ fontSize: 10, fill: "#8888a0" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 8, fontSize: 12 }}
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, undefined]}
                />
                <Area type="monotone" dataKey="houseEdge" stackId="1" stroke="#8b5cf6" fill="#8b5cf680" name="House Edge" />
                <Area type="monotone" dataKey="fees" stackId="1" stroke="#3b82f6" fill="#3b82f680" name="Fees" />
                <Area type="monotone" dataKey="commissions" stackId="1" stroke="#22c55e" fill="#22c55e80" name="Commissions" />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Revenue Breakdown</div>
          <div style={{ height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 8, fontSize: 12 }}
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, undefined]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Revenue table */}
      <div className="card">
        <div className="card-header">Daily Breakdown</div>
        <div style={{ maxHeight: 400, overflowY: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th style={{ textAlign: "right" }}>House Edge</th>
                <th style={{ textAlign: "right" }}>Fees</th>
                <th style={{ textAlign: "right" }}>Commissions</th>
                <th style={{ textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {revenue?.slice().reverse().map((r) => (
                <tr key={r.date}>
                  <td>{r.date}</td>
                  <td style={{ textAlign: "right" }}>${r.houseEdge.toLocaleString()}</td>
                  <td style={{ textAlign: "right" }}>${r.fees.toLocaleString()}</td>
                  <td style={{ textAlign: "right" }}>${r.commissions.toLocaleString()}</td>
                  <td style={{ textAlign: "right", fontWeight: 600 }}>${r.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
