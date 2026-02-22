import { NextRequest, NextResponse } from "next/server";
import {
  getServiceHealth,
  getSignups,
  getReferrals,
  getRevenue,
  getPerformanceMetrics,
  getAlerts,
  toCSV,
} from "@/lib/data";

export const dynamic = "force-dynamic";

type DatasetName = "health" | "signups" | "referrals" | "revenue" | "performance" | "alerts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dataFetchers: Record<DatasetName, () => any[]> = {
  health: getServiceHealth,
  signups: () => getSignups(30),
  referrals: getReferrals,
  revenue: () => getRevenue(30),
  performance: getPerformanceMetrics,
  alerts: getAlerts,
};

export function GET(req: NextRequest) {
  const dataset = req.nextUrl.searchParams.get("dataset") as DatasetName | null;
  const format = req.nextUrl.searchParams.get("format") ?? "json";

  if (!dataset || !dataFetchers[dataset]) {
    return NextResponse.json(
      { error: "Invalid dataset. Options: " + Object.keys(dataFetchers).join(", ") },
      { status: 400 }
    );
  }

  const data = dataFetchers[dataset]();

  if (format === "csv") {
    const csv = toCSV(data);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${dataset}-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${dataset}-${new Date().toISOString().split("T")[0]}.json"`,
    },
  });
}
