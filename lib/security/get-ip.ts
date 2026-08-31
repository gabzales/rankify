import { headers } from "next/headers";

/**
 * Best-effort client IP extraction for use inside Server Actions.
 * Trusts x-forwarded-for / x-real-ip as set by Vercel's edge network.
 * This is inherently spoofable if the app is ever run behind a proxy
 * that doesn't strip client-supplied headers — Vercel's platform does
 * strip/overwrite these, so this is safe there. If self-hosting behind
 * a different reverse proxy, verify it does the same before trusting this.
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = h.get("x-real-ip");
  if (real) return real;
  return "unknown";
}
