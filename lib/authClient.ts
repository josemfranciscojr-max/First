import { fetchJson } from "./fetchJson";

/** Checks a passcode against the server for the given role. Never throws. */
export async function verifyPasscode(role: "checkin" | "dashboard", passcode: string): Promise<boolean> {
  const res = await fetchJson<{ ok?: boolean }>("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, passcode }),
  });
  return Boolean(res.data?.ok);
}
