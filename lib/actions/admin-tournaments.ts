"use server";

import { db } from "@/lib/db";
import { tournaments, users } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type ActionState = { error?: string; success?: boolean };

export async function listAllTournaments() {
  const admin = await requireAdmin();
  if (!admin) return [];

  return db
    .select({
      id: tournaments.id,
      title: tournaments.title,
      status: tournaments.status,
      isPublic: tournaments.isPublic,
      createdAt: tournaments.createdAt,
      organizerUsername: users.username,
      organizerEmail: users.email,
    })
    .from(tournaments)
    .innerJoin(users, eq(tournaments.organizerId, users.id))
    .orderBy(tournaments.createdAt);
}

export async function adminSetTournamentStatus(
  tournamentId: string,
  status: "draft" | "upcoming" | "live" | "finished" | "archived"
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  await db.update(tournaments).set({ status, updatedAt: new Date() }).where(eq(tournaments.id, tournamentId));

  revalidatePath("/superadmin");
  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/tournaments");
  return { success: true };
}

export async function adminSetTournamentVisibility(
  tournamentId: string,
  isPublic: boolean
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  await db.update(tournaments).set({ isPublic, updatedAt: new Date() }).where(eq(tournaments.id, tournamentId));

  revalidatePath("/superadmin");
  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/tournaments");
  return { success: true };
}

export async function adminDeleteTournament(tournamentId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  await db.delete(tournaments).where(eq(tournaments.id, tournamentId));

  revalidatePath("/superadmin");
  revalidatePath("/tournaments");
  return { success: true };
}
