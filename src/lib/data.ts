// Simulated data store for Purple Flea analytics
// In production, replace with real database queries

export interface ServiceHealth {
  name: string;
  status: "healthy" | "degraded" | "down";
  uptime: number;
  latency: number;
  lastCheck: string;
  errorRate: number;
}

export interface SignupData {
  date: string;
  count: number;
  source: string;
}

export interface ReferralData {
  code: string;
  owner: string;
  clicks: number;
  signups: number;
  conversionRate: number;
  revenue: number;
}

export interface RevenueEntry {
  date: string;
  houseEdge: number;
  fees: number;
  commissions: number;
  total: number;
}

export interface PerformanceMetric {
  endpoint: string;
  p50: number;
  p95: number;
  p99: number;
  rps: number;
  errorRate: number;
}

export interface Alert {
  id: string;
  severity: "critical" | "warning" | "info";
  service: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

function rand(min: number, max: number) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomStatus(): "healthy" | "degraded" | "down" {
  const r = Math.random();
  if (r > 0.15) return "healthy";
  if (r > 0.03) return "degraded";
  return "down";
}

const SERVICE_NAMES = [
  "API Gateway",
  "Auth Service",
  "Betting Engine",
  "Payment Processor",
  "Referral Service",
  "Notification Service",
  "User Service",
  "Odds Engine",
];

export function getServiceHealth(): ServiceHealth[] {
  return SERVICE_NAMES.map((name) => ({
    name,
    status: randomStatus(),
    uptime: rand(95, 99.99),
    latency: rand(5, 250),
    lastCheck: new Date().toISOString(),
    errorRate: rand(0, 5),
  }));
}

export function getSignups(days: number = 30): SignupData[] {
  const sources = ["organic", "referral", "paid", "social"];
  const data: SignupData[] = [];
  for (let i = days; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    for (const source of sources) {
      data.push({
        date: d.toISOString().split("T")[0],
        count: Math.floor(rand(5, 120)),
        source,
      });
    }
  }
  return data;
}

export function getReferrals(): ReferralData[] {
  const names = ["alice", "bob", "charlie", "dana", "eve", "frank", "grace", "hank", "iris", "jack"];
  return names.map((owner) => {
    const clicks = Math.floor(rand(50, 5000));
    const signups = Math.floor(clicks * rand(0.02, 0.15));
    return {
      code: `PF-${owner.toUpperCase()}-${Math.floor(rand(100, 999))}`,
      owner,
      clicks,
      signups,
      conversionRate: signups / clicks,
      revenue: rand(100, 15000),
    };
  });
}

export function getRevenue(days: number = 30): RevenueEntry[] {
  const data: RevenueEntry[] = [];
  for (let i = days; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const houseEdge = rand(2000, 18000);
    const fees = rand(500, 4000);
    const commissions = rand(300, 2500);
    data.push({
      date: d.toISOString().split("T")[0],
      houseEdge,
      fees,
      commissions,
      total: houseEdge + fees + commissions,
    });
  }
  return data;
}

const ENDPOINTS = [
  "POST /api/auth/login",
  "POST /api/auth/register",
  "GET /api/users/me",
  "POST /api/bets/place",
  "GET /api/bets/history",
  "GET /api/odds/live",
  "POST /api/payments/deposit",
  "POST /api/payments/withdraw",
  "GET /api/referrals/stats",
  "POST /api/referrals/claim",
];

export function getPerformanceMetrics(): PerformanceMetric[] {
  return ENDPOINTS.map((endpoint) => ({
    endpoint,
    p50: rand(10, 80),
    p95: rand(80, 300),
    p99: rand(200, 800),
    rps: rand(10, 500),
    errorRate: rand(0, 3),
  }));
}

let alertIdCounter = 1;

const ALERT_MESSAGES = [
  { severity: "critical" as const, msg: "Service unreachable for >30s" },
  { severity: "critical" as const, msg: "Error rate exceeded 10% threshold" },
  { severity: "warning" as const, msg: "Response time p95 > 500ms" },
  { severity: "warning" as const, msg: "Memory usage above 85%" },
  { severity: "warning" as const, msg: "Disk usage above 90%" },
  { severity: "info" as const, msg: "Deployment completed successfully" },
  { severity: "info" as const, msg: "Auto-scaling triggered: +2 instances" },
  { severity: "info" as const, msg: "SSL certificate renewal scheduled" },
];

export function getAlerts(): Alert[] {
  return ALERT_MESSAGES.map((a) => {
    const ts = new Date();
    ts.setMinutes(ts.getMinutes() - Math.floor(rand(1, 1440)));
    return {
      id: `alert-${alertIdCounter++}`,
      severity: a.severity,
      service: SERVICE_NAMES[Math.floor(Math.random() * SERVICE_NAMES.length)],
      message: a.msg,
      timestamp: ts.toISOString(),
      acknowledged: Math.random() > 0.5,
    };
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toCSV(data: any[]): string {
  if (data.length === 0) return "";
  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => {
      const val = String(row[h] ?? "");
      return val.includes(",") ? `"${val}"` : val;
    }).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
