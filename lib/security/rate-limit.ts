/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * IMPORTANT LIMITATION: this state lives in the Node.js process memory.
 * On Vercel, each serverless function invocation may run in a different
 * process/instance, so this does NOT provide a hard guarantee across a
 * distributed deployment — a determined attacker spreading requests across
 * many cold-started instances can partially evade it. It DOES still catch
 * the overwhelming majority of real-world abuse (scripted brute force from
 * one source hitting a warm instance repeatedly) and costs nothing to run.
 *
 * For a hard guarantee under real DDoS/brute-force load, put Cloudflare (or
 * Vercel's own Attack Challenge / Firewall) in front of the app, and/or move
 * this to a shared store (Upstash Redis, Vercel KV) — see README.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Periodically drop expired buckets so this doesn't grow unbounded on a
// long-lived instance.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}, 5 * 60 * 1000).unref?.();

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterMs: number };

/**
 * @param key Unique identifier for the caller + action, e.g. `login:${ip}`.
 * @param limit Max requests allowed within the window.
 * @param windowMs Window size in milliseconds.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: existing.resetAt - now };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, retryAfterMs: 0 };
}
