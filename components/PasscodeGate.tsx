"use client";

import { FormEvent, useEffect, useState } from "react";

interface Props {
  storageKey: string;
  title: string;
  emoji: string;
  /** Called with the passcode to verify it's actually correct against the server. */
  verify: (passcode: string) => Promise<boolean>;
  children: (passcode: string) => React.ReactNode;
}

export default function PasscodeGate({ storageKey, title, emoji, verify, children }: Props) {
  const [passcode, setPasscode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(storageKey) : null;
    setHydrated(true);
    if (!saved) return;
    verify(saved).then((ok) => {
      if (ok) setPasscode(saved);
      else localStorage.removeItem(storageKey);
    });
  }, [storageKey, verify]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setChecking(true);
    const ok = await verify(input);
    setChecking(false);
    if (!ok) {
      setError("That passcode isn't right — try again.");
      return;
    }
    localStorage.setItem(storageKey, input);
    setPasscode(input);
  }

  if (passcode) return <>{children(passcode)}</>;

  if (!hydrated) return null;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="text-4xl">{emoji}</div>
      <h1 className="text-xl font-semibold text-plum-800">{title}</h1>
      <form onSubmit={onSubmit} className="w-full space-y-3">
        <input
          type="password"
          inputMode="text"
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter passcode"
          className="w-full rounded-xl border border-plum-200 bg-white px-4 py-3 text-center text-lg tracking-wide outline-none focus:border-blush-400 focus:ring-2 focus:ring-blush-200"
        />
        {error && <p className="text-center text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={checking || !input}
          className="w-full rounded-xl bg-blush-500 px-4 py-3 font-medium text-white shadow-soft transition hover:bg-blush-600 disabled:opacity-50"
        >
          {checking ? "Checking…" : "Enter"}
        </button>
      </form>
    </main>
  );
}
