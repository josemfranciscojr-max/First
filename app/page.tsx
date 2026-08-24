import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <div className="text-5xl">💌</div>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-plum-800">Us — Check In</h1>
        <p className="text-plum-600">
          A tiny private space just for the two of you — one tap to say how you&apos;re
          really feeling, and it shows up instantly on the other side.
        </p>
      </div>

      <div className="grid w-full gap-4">
        <Link
          href="/checkin"
          className="rounded-2xl bg-blush-500 px-6 py-4 font-medium text-white shadow-soft transition hover:bg-blush-600"
        >
          💗 I want to check in
        </Link>
        <Link
          href="/dashboard"
          className="rounded-2xl border border-plum-200 bg-white/70 px-6 py-4 font-medium text-plum-700 shadow-soft transition hover:bg-white"
        >
          🔎 See how they&apos;re doing
        </Link>
      </div>

      <p className="max-w-xs text-xs text-plum-400">
        Both pages are protected with a private passcode you set up yourself — see the README
        for setup.
      </p>
    </main>
  );
}
