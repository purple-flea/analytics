import { NextResponse } from "next/server";
import { getPerformanceMetrics } from "@/lib/data";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getPerformanceMetrics());
}
