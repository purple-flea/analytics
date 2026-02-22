"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, DollarSign, Gauge, Bell, Download } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/revenue", label: "Revenue", icon: DollarSign },
  { href: "/performance", label: "Performance", icon: Gauge },
  { href: "/alerts", label: "Alerts", icon: Bell },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 220,
        minHeight: "100vh",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        padding: "1.5rem 1rem",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div style={{ marginBottom: "1.5rem", padding: "0 0.5rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--accent-purple)" }}>
          Purple Flea
        </h1>
        <p style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: 2 }}>
          Analytics Dashboard
        </p>
      </div>

      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`nav-link ${pathname.startsWith(href) ? "active" : ""}`}
          style={{ display: "flex", alignItems: "center", gap: 10 }}
        >
          <Icon size={16} />
          {label}
        </Link>
      ))}

      <div style={{ marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
        <p style={{ fontSize: "0.7rem", color: "var(--text-secondary)", padding: "0 0.5rem" }}>
          Export
        </p>
        {["health", "revenue", "signups", "referrals", "performance", "alerts"].map((ds) => (
          <div key={ds} style={{ display: "flex", gap: 4, marginTop: 4, padding: "0 0.5rem" }}>
            <a
              href={`/api/export?dataset=${ds}&format=csv`}
              style={{ fontSize: "0.7rem", color: "var(--accent-purple)" }}
            >
              {ds}.csv
            </a>
            <a
              href={`/api/export?dataset=${ds}&format=json`}
              style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}
            >
              json
            </a>
          </div>
        ))}
      </div>
    </aside>
  );
}
