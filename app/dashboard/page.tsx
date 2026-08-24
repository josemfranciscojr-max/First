"use client";

import { useCallback, useEffect, useState } from "react";
import PasscodeGate from "@/components/PasscodeGate";
import { getMood } from "@/lib/moods";
import { Entry } from "@/lib/types";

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

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.round(hr / 24);
  return `${days}d ago`;
}

function EntryCard({ entry, isLatest }: { entry: Entry; isLatest?: boolean }) {
  const mood = getMood(entry.mood);
  return (
    <div
      className={`rounded-2xl border p-4 ${
        isLatest && mood.flag
          ? "border-red-200 bg-red-50/70 shadow-soft"
          : "border-plum-100 bg-white"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{mood.emoji}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${mood.color}`}>{mood.label}</span>
        </div>
        <span className="text-xs text-plum-400">{timeAgo(entry.createdAt)}</span>
      </div>
      {entry.note && <p className="mt-2 text-sm text-plum-700">{entry.note}</p>}
      {entry.needs.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {entry.needs.map((n) => (
            <span key={n} className="rounded-full bg-plum-100 px-2 py-0.5 text-xs text-plum-700">
              {n}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function useDashboardData() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async (passcode: string) => {
    try {
      const res = await fetch("/api/entries", { headers: { "x-passcode": passcode } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load.");
      setEntries(data.entries);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load.");
    }
  }, []);

  return { entries, error, load };
}

function DashboardView({ passcode }: { passcode: string }) {
  const { entries, error, load } = useDashboardData();

  useEffect(() => {
    load(passcode);
    const id = setInterval(() => load(passcode), 20000);
    return () => clearInterval(id);
  }, [passcode, load]);

  const latest = entries?.[0];
  const rest = entries?.slice(1) ?? [];

  return (
    <main className="mx-auto min-h-screen max-w-md px-6 py-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-plum-800">How they&apos;re doing</h1>
        <button
          onClick={() => load(passcode)}
          className="rounded-full border border-plum-200 bg-white px-3 py-1.5 text-xs font-medium text-plum-600 hover:bg-plum-50"
        >
          ↻ Refresh
        </button>
      </header>

      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {entries === null && !error && <p className="text-center text-plum-400">Loading…</p>}

      {entries?.length === 0 && (
        <p className="rounded-2xl border border-dashed border-plum-200 p-6 text-center text-sm text-plum-500">
          No check-ins yet. Once they send one, it&apos;ll show up here.
        </p>
      )}

      {latest && (
        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-plum-400">Latest</h2>
          <EntryCard entry={latest} isLatest />
          {getMood(latest.mood).flag && (
            <p className="mt-2 text-center text-xs text-red-500">
              They might need you right now — maybe reach out 💗
            </p>
          )}
        </section>
      )}

      {rest.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-plum-400">History</h2>
          <div className="space-y-3">
            {rest.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function DashboardPage() {
  const verifyDashboard = useCallback((code: string) => verify("dashboard", code), []);
  return (
    <PasscodeGate storageKey="dashboard-passcode" title="Enter your passcode" emoji="🔐" verify={verifyDashboard}>
      {(passcode) => <DashboardView passcode={passcode} />}
    </PasscodeGate>
  );
}
