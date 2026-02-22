import { NextRequest, NextResponse } from "next/server";
import { getSignups } from "@/lib/data";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const days = Number(req.nextUrl.searchParams.get("days") ?? 30);
  return NextResponse.json(getSignups(days));
}
