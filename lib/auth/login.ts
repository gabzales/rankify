"use server";

import { signIn } from "@/lib/auth";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { AuthError } from "next-auth";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = await getClientIp();
  const identifier = String(formData.get("identifier") ?? "");

  // Rate limit by IP (stops distributed spam from one source) AND by the
  // identifier being guessed (stops credential-stuffing against one account
  // from many IPs). Both must pass.
  const ipLimit = rateLimit(`login-ip:${ip}`, 10, 15 * 60 * 1000);
  const idLimit = rateLimit(`login-id:${identifier.toLowerCase()}`, 8, 15 * 60 * 1000);

  if (!ipLimit.allowed || !idLimit.allowed) {
    return { error: "Terlalu banyak percobaan login. Coba lagi dalam beberapa menit." };
  }

  const turnstileOk = await verifyTurnstile(formData.get("cf-turnstile-response") as string | null, ip);
  if (!turnstileOk) {
    return { error: "Verifikasi keamanan gagal, coba klik Login sekali lagi." };
  }

  try {
    await signIn("credentials", {
      identifier,
      password: formData.get("password"),
      redirectTo: "/admin",
    });
    return {};
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "Email/username atau password salah." };
    }
    // NEXT_REDIRECT is thrown by a successful signIn() to perform the
    // redirect — it must propagate, not be swallowed as an error.
    throw err;
  }
}
