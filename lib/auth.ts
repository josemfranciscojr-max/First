import { NextRequest } from "next/server";

export type Role = "checkin" | "dashboard";

function expectedPasscode(role: Role): string | undefined {
  return role === "checkin" ? process.env.CHECKIN_PASSCODE : process.env.DASHBOARD_PASSCODE;
}

/** Returns true if the request carries the correct passcode for the given role. */
export function isAuthorized(req: NextRequest, role: Role): boolean {
  const expected = expectedPasscode(role);
  // If no passcode is configured on the server, don't silently allow access —
  // fail closed and surface a clear setup error instead.
  if (!expected) return false;
  const provided = req.headers.get("x-passcode") ?? "";
  return provided === expected;
}

export function isConfigured(role: Role): boolean {
  return Boolean(expectedPasscode(role));
}
