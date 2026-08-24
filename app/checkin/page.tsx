"use client";

import { useCallback, useState } from "react";
import PasscodeGate from "@/components/PasscodeGate";
import { MOODS, NEEDS } from "@/lib/moods";
import { MoodKey } from "@/lib/types";

async function verify(role: "checkin" | "dashboard", passcode: string): Promise<boolean> {
  try {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, passcode }),
    });
    const data = await res.json();
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

function CheckInForm({ passcode }: { passcode: string }) {
  const [mood, setMood] = useState<MoodKey | null>(null);
  const [note, setNote] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function toggleNeed(need: string) {
    setNeeds((prev) => (prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]));
  }

  async function send() {
    if (!mood) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-passcode": passcode },
        body: JSON.stringify({ mood, note, needs }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  function sendAnother() {
    setMood(null);
    setNote("");
    setNeeds([]);
    setSent(false);
  }

  if (sent) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 py-16 text-center">
        <div className="text-5xl">💗</div>
        <h1 className="text-xl font-semibold text-plum-800">Sent</h1>
        <p className="text-plum-600">They&apos;ll see this right away. Thank you for sharing.</p>
        <button
          onClick={sendAnother}
          className="rounded-xl border border-plum-200 bg-white px-5 py-2.5 text-sm font-medium text-plum-700 hover:bg-plum-50"
        >
          Send another update
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-md px-6 py-10 pb-24">
      <header className="mb-6 text-center">
        <h1 className="text-xl font-semibold text-plum-800">How are you, really?</h1>
        <p className="mt-1 text-sm text-plum-500">Pick what fits — this goes straight to them.</p>
      </header>

      <section className="mb-6">
        <div className="grid grid-cols-4 gap-2.5">
          {MOODS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMood(m.key)}
              className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 transition ${
                mood === m.key
                  ? "border-blush-400 bg-blush-50 shadow-soft"
                  : "border-plum-100 bg-white hover:border-plum-200"
              }`}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[11px] font-medium text-plum-600">{m.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-sm font-medium text-plum-600">What would help right now? (optional)</h2>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((need) => (
            <button
              key={need}
              onClick={() => toggleNeed(need)}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                needs.includes(need)
                  ? "border-plum-400 bg-plum-100 text-plum-800"
                  : "border-plum-100 bg-white text-plum-600 hover:border-plum-200"
              }`}
            >
              {need}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-sm font-medium text-plum-600">Want to say more? (optional)</h2>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Anything on your mind…"
          rows={4}
          className="w-full resize-none rounded-2xl border border-plum-100 bg-white px-4 py-3 text-sm outline-none focus:border-blush-400 focus:ring-2 focus:ring-blush-200"
        />
      </section>

      {error && <p className="mb-4 text-center text-sm text-red-500">{error}</p>}

      <button
        onClick={send}
        disabled={!mood || sending}
        className="fixed inset-x-6 bottom-6 mx-auto max-w-[calc(28rem-3rem)] rounded-2xl bg-blush-500 px-6 py-4 font-medium text-white shadow-soft transition hover:bg-blush-600 disabled:opacity-40"
      >
        {sending ? "Sending…" : "Send"}
      </button>
    </main>
  );
}

export default function CheckInPage() {
  const verifyCheckin = useCallback((code: string) => verify("checkin", code), []);
  return (
    <PasscodeGate storageKey="checkin-passcode" title="Enter your passcode" emoji="🔐" verify={verifyCheckin}>
      {(passcode) => <CheckInForm passcode={passcode} />}
    </PasscodeGate>
  );
}
