"use server";

import { db } from "@/lib/db";
import { users, tournaments } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type ActionState = { error?: string; success?: boolean };

export async function listUsers() {
  const admin = await requireAdmin();
  if (!admin) return [];

  return db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      suspended: users.suspended,
      theme: users.theme,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(users.createdAt);
}

export async function listUsersForCredits() {
  const admin = await requireAdmin();
  if (!admin) return [];

  return db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      credits: users.credits,
      planId: users.planId,
    })
    .from(users)
    .orderBy(users.createdAt);
}

export async function setUserRole(
  userId: string,
  role: "organizer" | "admin"
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  if (admin.id === userId && role !== "admin") {
    return { error: "Kamu tidak bisa mencabut role admin dari akunmu sendiri." };
  }

  await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, userId));
  revalidatePath("/superadmin");
  return { success: true };
}

export async function setUserSuspended(
  userId: string,
  suspended: boolean
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  if (admin.id === userId && suspended) {
    return { error: "Kamu tidak bisa menangguhkan akunmu sendiri." };
  }

  await db.update(users).set({ suspended, updatedAt: new Date() }).where(eq(users.id, userId));
  revalidatePath("/superadmin");
  return { success: true };
}

export async function deleteUser(userId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  if (admin.id === userId) {
    return { error: "Kamu tidak bisa menghapus akunmu sendiri." };
  }

  // tournaments.organizerId cascades on delete, so this also removes
  // all tournaments/teams/matches/results owned by this user.
  await db.delete(users).where(eq(users.id, userId));
  revalidatePath("/superadmin");
  return { success: true };
}
