import { NextRequest, NextResponse } from "next/server";
import { isConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

const roleEnv: Record<string, string | undefined> = {
  checkin: process.env.CHECKIN_PASSCODE,
  dashboard: process.env.DASHBOARD_PASSCODE,
};

/** Verifies a passcode for a given role without exposing the real value to the client. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const role = body?.role;
  const passcode = body?.passcode ?? "";

  if (role !== "checkin" && role !== "dashboard") {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }
  if (!isConfigured(role)) {
    return NextResponse.json(
      { ok: false, error: `Server is missing ${role === "checkin" ? "CHECKIN_PASSCODE" : "DASHBOARD_PASSCODE"}.` },
      { status: 500 }
    );
  }

  const ok = passcode === roleEnv[role];
  return NextResponse.json({ ok });
}
