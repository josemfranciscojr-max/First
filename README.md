# Us — Check In 💌

A tiny, private check-in app for two. Your girlfriend opens `/checkin` on her
phone, taps a mood, optionally adds a note and what would help her right now,
and hits send. It shows up instantly on your `/dashboard`, with anything that
might need attention (sad, upset, anxious, not feeling well) visually flagged.

There's no sign-up, no accounts, no social feed — just two passcode-protected
pages and a shared list of check-ins.

## How it works

- **`/checkin`** — mood picker, optional "what would help" tags, optional
  free-text note. Protected by a passcode only she knows.
- **`/dashboard`** — shows the latest check-in front and center (highlighted
  if it needs attention) plus a scrollable history. Auto-refreshes every 20
  seconds. Protected by a separate passcode only you know.
- Passcodes are simple shared secrets (set via environment variables) so the
  app stays private even though its URL is public once deployed. They're
  checked server-side on every request — never hard-coded or shipped to the
  browser.
- Entries are stored in [Upstash Redis](https://upstash.com) via Vercel's
  Marketplace database integration. Locally (with no Redis configured) they
  fall back to a JSON file in the OS temp directory, purely for development
  convenience.
- Optionally, you can also get an email the moment she checks in — see
  [step 3](#3-get-emailed-when-she-checks-in-optional) below.

## 1. Run it locally

```bash
npm install
cp .env.example .env
# edit .env and set CHECKIN_PASSCODE / DASHBOARD_PASSCODE to whatever you like
npm run dev
```

Open http://localhost:3000 — try `/checkin` on one tab and `/dashboard` on
another. No Redis needed locally; entries are saved to a temp file
automatically.

## 2. Deploy to Vercel

1. Push this repo to GitHub (already done if you're reading this from the repo).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo. Vercel
   auto-detects Next.js — no build config needed.
3. Before (or right after) the first deploy, add environment variables under
   **Project Settings → Environment Variables**:
   - `CHECKIN_PASSCODE` — the code she'll type on `/checkin`
   - `DASHBOARD_PASSCODE` — the code you'll type on `/dashboard`
4. Add persistent storage so entries survive between visits: in the Vercel
   dashboard go to **Storage → Create Database → Redis** (via the Upstash
   marketplace integration) and connect it to this project. Vercel adds the
   `KV_REST_API_URL` / `KV_REST_API_TOKEN` variables automatically — no
   further setup needed. (If your integration names the variables
   differently, e.g. `REDIS_URL`, just add `KV_REST_API_URL` /
   `KV_REST_API_TOKEN` yourself pointing at the same database's REST
   credentials, found in the Upstash console.)
5. Deploy. Share the `/checkin` link + passcode with your girlfriend, and
   keep the `/dashboard` link + its passcode for yourself.

**Without step 4** the app still deploys and works, but check-ins won't
persist reliably across serverless invocations — you'll want Redis connected
before relying on it day to day.

## 3. Get emailed when she checks in (optional)

The dashboard already updates live, but if you'd rather get pinged by email
the instant she sends a check-in:

1. Sign up free at [resend.com](https://resend.com) (no credit card needed
   for the free tier — 100 emails/day, 3,000/month).
2. In the Resend dashboard, go to **API Keys → Create API Key** and copy it.
3. Add these environment variables (locally in `.env`, or in Vercel under
   **Project Settings → Environment Variables** — redeploy after adding):
   - `RESEND_API_KEY` — the key from step 2
   - `NOTIFY_EMAIL` — the address that should receive the notifications
     (yours)
4. That's it — leave `NOTIFY_FROM_EMAIL` unset. Resend will send from its
   shared test address, which by default can only deliver to the email you
   signed up to Resend with. If you want it sent from your own address (e.g.
   `checkin@yourdomain.com`) and delivered anywhere, verify a domain under
   **Domains** in Resend, then set `NOTIFY_FROM_EMAIL` to an address on it.

Every check-in email includes the mood, her note, and anything she flagged
as something that would help — check-ins that need attention (sad, upset,
anxious, not feeling well) get a subject line that says so. If email isn't
configured, or a send ever fails, the check-in itself still always goes
through and shows up on `/dashboard` — email is a notification layer on top,
never a dependency.

## Notes on privacy

- Nothing here is end-to-end encrypted — treat it like a shared notes app
  between the two of you, not a security product. Anyone who has both the
  URL and a passcode can read/write.
- Only share the `/checkin` passcode with your girlfriend and the
  `/dashboard` passcode with yourself.
- If a passcode ever leaks, just change the environment variable in Vercel
  and redeploy — old sessions are invalidated immediately since every request
  is re-checked against the live value.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Upstash Redis (via
`@upstash/redis`) for storage · [Resend](https://resend.com) for optional
email notifications.

## Bonus page: `/cars` — Car Configurator

This repo also includes an unrelated demo page at **`/cars`**: pick a car
(iconic sports cars, current Audi Sport models, and current BMW M models),
then customize its paint, wheels, brake calipers, rear wing, and ride
height. Every spec sheet (engine, horsepower, torque, 0–60, top speed,
MSRP) is real data gathered from manufacturer and press sources — car
silhouettes are original stylized illustrations, not reproductions of any
manufacturer's design. It needs no environment variables or database and
deploys automatically with the rest of this Next.js app on Vercel (steps
above) — just visit `/cars` on the deployed URL. Car data lives in
`lib/carData.ts` if you want to add or update models.
