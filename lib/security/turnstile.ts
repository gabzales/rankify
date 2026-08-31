/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Must be called on every form submission that requires bot protection —
 * client-side widget presence alone proves nothing, since a script can
 * submit the form directly without ever rendering the widget.
 */
export async function verifyTurnstile(token: string | null, remoteIp?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    // Fail closed in production if misconfigured; fail open only in local
    // dev when no key is set at all, so `npm run dev` isn't blocked before
    // the developer has created a Turnstile site.
    if (process.env.NODE_ENV === "production") {
      console.error("TURNSTILE_SECRET_KEY is not set in production.");
      return false;
    }
    return true;
  }

  if (!token) return false;

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret,
        response: token,
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      }),
    });

    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch {
    // Network failure talking to Cloudflare — fail closed, don't let an
    // outage on their end silently disable bot protection on ours.
    return false;
  }
}
