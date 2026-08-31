"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { useEffect, useState } from "react";

/**
 * Renders the Cloudflare Turnstile widget. Requires
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY to be set — if it's missing, renders
 * nothing so local dev without a configured Turnstile site doesn't break
 * (the server-side verifyTurnstile() also fails open in dev-without-key,
 * see lib/security/turnstile.ts).
 *
 * If the widget spins forever without ever resolving (no visible error,
 * just stuck), the most common real-world cause is the site key's domain
 * allowlist not including the current domain (Cloudflare error code
 * 110200) — Turnstile tends to hang/retry silently in that case rather
 * than surfacing a clear message. We surface one anyway after a timeout,
 * and on any explicit error/expiry, so this is diagnosable without
 * needing to open devtools.
 */
export default function TurnstileWidget() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [status, setStatus] = useState<"loading" | "ok" | "stuck" | "error">("loading");

  useEffect(() => {
    if (!siteKey) return;
    const t = setTimeout(() => {
      setStatus((s) => (s === "loading" ? "stuck" : s));
    }, 8000);
    return () => clearTimeout(t);
  }, [siteKey]);

  if (!siteKey) return null;

  return (
    <div>
      <Turnstile
        siteKey={siteKey}
        options={{ theme: "dark", size: "flexible" }}
        onSuccess={() => setStatus("ok")}
        onError={() => setStatus("error")}
        onExpire={() => setStatus("error")}
      />
      {(status === "stuck" || status === "error") && (
        <p className="mt-2 text-xs text-yellow-400">
          Verifikasi keamanan {status === "stuck" ? "lambat merespons" : "gagal dimuat"}. Ini
          biasanya karena domain belum terdaftar di pengaturan Turnstile — hubungi admin kalau
          terus terjadi.
        </p>
      )}
    </div>
  );
}
