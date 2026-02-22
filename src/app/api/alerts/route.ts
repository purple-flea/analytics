import { NextRequest, NextResponse } from "next/server";
import { getAlerts } from "@/lib/data";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getAlerts());
}

export function POST(req: NextRequest) {
  // In production: acknowledge alert, update DB
  return NextResponse.json({ ok: true });
}
