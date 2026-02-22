import { NextResponse } from "next/server";
import { getServiceHealth } from "@/lib/data";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getServiceHealth());
}
