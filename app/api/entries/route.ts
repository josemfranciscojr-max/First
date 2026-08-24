import { NextRequest, NextResponse } from "next/server";
import { isAuthorized, isConfigured } from "@/lib/auth";
import { getEntries } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isConfigured("dashboard")) {
    return NextResponse.json(
      { error: "Server is missing DASHBOARD_PASSCODE. Set it in your environment variables." },
      { status: 500 }
    );
  }
  if (!isAuthorized(req, "dashboard")) {
    return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
  }

  try {
    const entries = await getEntries();
    return NextResponse.json({ ok: true, entries });
  } catch (err) {
    console.error("Failed to load entries:", err);
    return NextResponse.json({ error: "Couldn't load check-ins — please try again." }, { status: 500 });
  }
}
