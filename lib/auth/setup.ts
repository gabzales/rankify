"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";

export type SetupState = { error?: string };

const setupSchema = z.object({
  username: z.string().min(3).max(32),
  email: z.string().email(),
  password: z.string().min(8),
});

/**
 * Returns true only if there is NOT yet any admin account in the database.
 * Used to gate /setup — once one admin exists, this route refuses to do
 * anything else, so it can never be used to create a second backdoor admin
 * even if someone finds the URL later.
 */
export async function setupIsAvailable(): Promise<boolean> {
  const [existingAdmin] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"))
    .limit(1);
  return !existingAdmin;
}

export async function createFirstAdmin(_prev: SetupState, formData: FormData): Promise<SetupState> {
  const ip = await getClientIp();
  const limit = rateLimit(`setup:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return { error: "Terlalu banyak percobaan. Coba lagi nanti." };
  }

  const available = await setupIsAvailable();
  if (!available) {
    return { error: "Setup sudah pernah dilakukan. Halaman ini terkunci permanen." };
  }

  const parsed = setupSchema.safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { username, email, password } = parsed.data;

  const [existingUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const passwordHash = await bcrypt.hash(password, 10);

  if (existingUser) {
    // Promote an existing account instead of erroring, in case the person
    // already registered normally and just wants to become admin.
    await db.update(users).set({ role: "admin", passwordHash }).where(eq(users.id, existingUser.id));
  } else {
    await db.insert(users).values({
      username,
      email,
      passwordHash,
      role: "admin",
      theme: "blue",
    });
  }

  redirect("/login?setup=1");
}
