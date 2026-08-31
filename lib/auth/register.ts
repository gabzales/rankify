"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getSiteSettings } from "@/lib/actions/site-settings";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";

const registerSchema = z.object({
  username: z.string().min(3).max(32),
  email: z.string().email(),
  password: z.string().min(8),
});

export type RegisterState = {
  error?: string;
  success?: boolean;
};

export async function registerOrganizer(
  _prev: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const ip = await getClientIp();

  // 5 registration attempts per IP per hour — generous for real users,
  // painful for scripted account-creation abuse.
  const limit = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return { error: "Terlalu banyak percobaan pendaftaran. Coba lagi nanti." };
  }

  const turnstileOk = await verifyTurnstile(formData.get("cf-turnstile-response") as string | null, ip);
  if (!turnstileOk) {
    return { error: "Verifikasi keamanan gagal, coba klik Daftar sekali lagi." };
  }

  const settings = await getSiteSettings();
  if (!settings.registrationEnabled) {
    return { error: "Pendaftaran akun baru sedang ditutup oleh admin." };
  }

  const parsed = registerSchema.safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { username, email, password } = parsed.data;

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, email), eq(users.username, username)))
    .limit(1);

  if (existing) {
    return { error: "Email atau username sudah digunakan." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await db.insert(users).values({
    username,
    email,
    passwordHash,
    role: "organizer",
    theme: "blue",
  });

  return { success: true };
}
