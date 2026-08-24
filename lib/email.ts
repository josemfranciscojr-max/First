import { Entry } from "./types";
import { getMood } from "./moods";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Emails a notification for a new check-in via Resend (https://resend.com).
 * Silently no-ops if RESEND_API_KEY / NOTIFY_EMAIL aren't configured, so
 * email stays optional — the app works without it.
 */
export async function sendCheckinEmail(entry: Entry): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return;

  const from = process.env.NOTIFY_FROM_EMAIL || "Us Check-In <onboarding@resend.dev>";
  const mood = getMood(entry.mood);
  const when = new Date(entry.createdAt).toLocaleString();

  const subject = mood.flag
    ? `${mood.emoji} She might need you — feeling ${mood.label.toLowerCase()}`
    : `${mood.emoji} New check-in — ${mood.label}`;

  const text = [
    `${mood.emoji} ${mood.label}`,
    entry.note ? `\n"${entry.note}"` : "",
    entry.needs.length ? `\nWhat might help: ${entry.needs.join(", ")}` : "",
    `\nSent ${when}`,
  ].join("");

  const html = `
    <div style="font-family: -apple-system, sans-serif; max-width: 480px;">
      <p style="font-size: 32px; margin: 0 0 12px;">${mood.emoji} <strong>${escapeHtml(mood.label)}</strong></p>
      ${entry.note ? `<p style="font-size: 16px; color: #333; line-height: 1.5;">&ldquo;${escapeHtml(entry.note)}&rdquo;</p>` : ""}
      ${
        entry.needs.length
          ? `<p style="font-size: 14px; color: #666;"><strong>What might help:</strong> ${entry.needs
              .map(escapeHtml)
              .join(", ")}</p>`
          : ""
      }
      <p style="font-size: 12px; color: #999; margin-top: 16px;">Sent ${when}</p>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, text, html }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend API error ${res.status}: ${body}`);
  }
}
