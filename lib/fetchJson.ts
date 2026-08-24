/**
 * fetch() + response.json() that never throws the raw
 * "Unexpected end of JSON input" style error at the caller — if the server
 * ever returns an empty or non-JSON body (a platform timeout, a crashed
 * function, a proxy error page), this surfaces a friendly message instead.
 */
export async function fetchJson<T = unknown>(
  input: RequestInfo,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  let res: Response;
  try {
    res = await fetch(input, init);
  } catch {
    return { ok: false, status: 0, data: null, error: "Couldn't reach the server — check your connection." };
  }

  const text = await res.text();
  if (!text) {
    return {
      ok: false,
      status: res.status,
      data: null,
      error: res.ok ? "Empty response from server." : `Server error (${res.status}). Please try again.`,
    };
  }

  try {
    const data = JSON.parse(text) as T;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: res.status, data: null, error: "Unexpected response from server. Please try again." };
  }
}
