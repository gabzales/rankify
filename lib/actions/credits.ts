"use server";

import { db } from "@/lib/db";
import { users, creditTransactions } from "@/lib/db/schema";
import { requireAdmin, auth } from "@/lib/auth";
import { eq, sql, and, or, gt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { UNLIMITED_CREDITS, isUnlimitedCredits } from "@/lib/credits-shared";

export type ActionState = { error?: string; success?: boolean };

/**
 * Atomically adjusts a user's credit balance by `delta` in a single SQL
 * UPDATE ... RETURNING, so concurrent callers (a retried payment webhook
 * racing an OCR scan, two scans firing at once, etc.) can't both read the
 * same stale balance and silently stomp on each other's write. Unlimited
 * users (sentinel -1) always stay at -1 regardless of delta.
 * Returns the resulting balance, or null if the user doesn't exist.
 */
async function adjustUserCreditsAtomic(userId: string, delta: number): Promise<number | null> {
  const [row] = await db
    .update(users)
    .set({
      credits: sql`CASE WHEN ${users.credits} = ${UNLIMITED_CREDITS} THEN ${UNLIMITED_CREDITS} ELSE GREATEST(${users.credits} + ${delta}, 0) END`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning({ credits: users.credits });

  return row ? row.credits : null;
}

/**
 * Admin-only: adds (or removes, with a negative amount) credits for a user.
 * Pass amount = "unlimited" to set the user to unlimited credits instead of
 * a fixed number — stored as the -1 sentinel so display logic can special-case it.
 */
export async function adminAdjustCredits(
  userId: string,
  amount: number | "unlimited",
  note?: string
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  const [user] = await db.select({ credits: users.credits }).from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return { error: "User tidak ditemukan." };

  if (amount === "unlimited") {
    await db.update(users).set({ credits: UNLIMITED_CREDITS, updatedAt: new Date() }).where(eq(users.id, userId));
    await db.insert(creditTransactions).values({
      userId,
      type: "admin_grant",
      amount: 0,
      balanceAfter: UNLIMITED_CREDITS,
      note: note || `Diset unlimited oleh admin ${admin.username ?? admin.id}`,
      createdByAdminId: admin.id,
    });
    revalidatePath("/superadmin");
    return { success: true };
  }

  if (isUnlimitedCredits(user.credits)) {
    return { error: "User ini sudah unlimited. Set ke angka tertentu dulu kalau mau ubah ke limited." };
  }

  const newBalance = await adjustUserCreditsAtomic(userId, amount);
  if (newBalance == null) return { error: "User tidak ditemukan." };

  await db.insert(creditTransactions).values({
    userId,
    type: "admin_grant",
    amount,
    balanceAfter: newBalance,
    note: note || `Disesuaikan oleh admin ${admin.username ?? admin.id}`,
    createdByAdminId: admin.id,
  });

  revalidatePath("/superadmin");
  return { success: true };
}

/**
 * Deducts 1 credit for running an OCR scan. The check ("does the user have
 * credit left?") and the deduction happen in one atomic UPDATE ... WHERE,
 * so two concurrent scans can't both pass the check against the same stale
 * balance and push credits negative or double-spend the last credit.
 */
export async function deductOcrCredit(userId: string, note?: string): Promise<ActionState> {
  const [row] = await db
    .update(users)
    .set({
      credits: sql`CASE WHEN ${users.credits} = ${UNLIMITED_CREDITS} THEN ${UNLIMITED_CREDITS} ELSE ${users.credits} - 1 END`,
      updatedAt: new Date(),
    })
    .where(and(eq(users.id, userId), or(eq(users.credits, UNLIMITED_CREDITS), gt(users.credits, 0))))
    .returning({ credits: users.credits });

  if (!row) {
    const [existing] = await db.select({ credits: users.credits }).from(users).where(eq(users.id, userId)).limit(1);
    if (!existing) return { error: "User tidak ditemukan." };
    return { error: "Credit kamu habis. Hubungi admin atau tunggu top up tersedia." };
  }

  await db.insert(creditTransactions).values({
    userId,
    type: "ocr_usage",
    amount: -1,
    balanceAfter: row.credits,
    note: note || "OCR scan",
  });

  return { success: true };
}

export async function getUserCreditHistory(userId: string, limit = 20) {
  const session = await auth();
  const requester = session?.user as any;
  if (!requester) return [];
  // Users can see their own history; admins can see anyone's.
  if (requester.id !== userId && requester.role !== "admin") return [];

  return db
    .select()
    .from(creditTransactions)
    .where(eq(creditTransactions.userId, userId))
    .orderBy(sql`${creditTransactions.createdAt} DESC`)
    .limit(limit);
}

export { adjustUserCreditsAtomic };
