import { NextRequest, NextResponse } from "next/server";
import { isAuthorized, isConfigured } from "@/lib/auth";
import { sendCheckinEmail } from "@/lib/email";
import { addEntry } from "@/lib/store";
import { MOODS } from "@/lib/moods";
import { NewEntryInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isConfigured("checkin")) {
    return NextResponse.json(
      { error: "Server is missing CHECKIN_PASSCODE. Set it in your environment variables." },
      { status: 500 }
    );
  }
  if (!isAuthorized(req, "checkin")) {
    return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
  }

  let body: NewEntryInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const validMoods = new Set(MOODS.map((m) => m.key));
  if (!body.mood || !validMoods.has(body.mood)) {
    return NextResponse.json({ error: "Please choose a mood." }, { status: 400 });
  }

  try {
    const entry = await addEntry({
      mood: body.mood,
      note: body.note,
      needs: Array.isArray(body.needs) ? body.needs.filter((n) => typeof n === "string") : [],
    });

    // Email is optional — a delivery failure shouldn't fail the check-in itself.
    try {
      await sendCheckinEmail(entry);
    } catch (err) {
      console.error("Failed to send notification email:", err);
    }

    return NextResponse.json({ ok: true, entry });
  } catch (err) {
    console.error("Failed to save check-in:", err);
    return NextResponse.json({ error: "Couldn't save that — please try again." }, { status: 500 });
  }
}
