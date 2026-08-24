import { Entry, NewEntryInput } from "./types";

const LIST_KEY = "checkin:entries";
const MAX_ENTRIES = 500;

const hasKv = Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---- Upstash Redis backend — used in production ----
async function getRedis() {
  const { Redis } = await import("@upstash/redis");
  return new Redis({
    url: process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
  });
}

async function kvGetAll(): Promise<Entry[]> {
  const redis = await getRedis();
  const raw = (await redis.lrange(LIST_KEY, 0, MAX_ENTRIES - 1)) as unknown[];
  return raw.map((item) => (typeof item === "string" ? JSON.parse(item) : (item as Entry)));
}

async function kvAdd(entry: Entry): Promise<void> {
  const redis = await getRedis();
  await redis.lpush(LIST_KEY, JSON.stringify(entry));
  await redis.ltrim(LIST_KEY, 0, MAX_ENTRIES - 1);
}

// ---- Local file backend — fallback when no Redis is configured ----
// Serverless platforms like Vercel only allow writes under the OS temp dir
// (process.cwd() is read-only there), so we use os.tmpdir() rather than a
// project-relative folder. This keeps the fallback from crashing in
// production; it's still ephemeral there (wiped between cold starts) and
// exists purely so the app degrades gracefully — connect Redis for real
// persistence, see README.
async function dataFile() {
  const os = await import("os");
  const path = await import("path");
  const dir = path.join(os.tmpdir(), "us-checkin-data");
  return { dir, file: path.join(dir, "entries.json") };
}

async function fileGetAll(): Promise<Entry[]> {
  const fs = await import("fs/promises");
  const { file } = await dataFile();
  try {
    const raw = await fs.readFile(file, "utf-8");
    const entries = JSON.parse(raw) as Entry[];
    return entries;
  } catch {
    return [];
  }
}

async function fileAdd(entry: Entry): Promise<void> {
  const fs = await import("fs/promises");
  const { dir, file } = await dataFile();
  await fs.mkdir(dir, { recursive: true });
  const existing = await fileGetAll();
  const next = [entry, ...existing].slice(0, MAX_ENTRIES);
  await fs.writeFile(file, JSON.stringify(next, null, 2), "utf-8");
}

/** Returns entries newest-first. */
export async function getEntries(): Promise<Entry[]> {
  const entries = hasKv ? await kvGetAll() : await fileGetAll();
  return entries.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function addEntry(input: NewEntryInput): Promise<Entry> {
  const entry: Entry = {
    id: makeId(),
    mood: input.mood,
    note: (input.note ?? "").slice(0, 2000).trim(),
    needs: (input.needs ?? []).slice(0, 20),
    createdAt: new Date().toISOString(),
  };
  if (hasKv) {
    await kvAdd(entry);
  } else {
    await fileAdd(entry);
  }
  return entry;
}

export function storageBackend(): "kv" | "file" {
  return hasKv ? "kv" : "file";
}
