"use server";

import { db } from "@/lib/db";
import { tournaments, teams, matches } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";

const tournamentSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(500).optional(),
  maxTeams: z.coerce.number().int().min(2).max(256).default(24),
});

export type ActionState = { error?: string; success?: boolean };

export async function createTournament(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const ip = await getClientIp();
  const limit = rateLimit(`create-tournament:${(session.user as any).id}`, 20, 60 * 60 * 1000);
  if (!limit.allowed) {
    return { error: "Terlalu banyak tournament dibuat dalam waktu singkat. Coba lagi nanti." };
  }

  const parsed = tournamentSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    maxTeams: formData.get("maxTeams") || 24,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const [created] = await db
    .insert(tournaments)
    .values({
      organizerId: (session.user as any).id,
      title: parsed.data.title,
      description: parsed.data.description,
      maxTeams: parsed.data.maxTeams,
      status: "draft",
    })
    .returning({ id: tournaments.id });

  revalidatePath("/admin");
  redirect(`/admin/tournaments/${created.id}`);
}

export async function updateTournamentStatus(
  tournamentId: string,
  status: "draft" | "upcoming" | "live" | "finished" | "archived"
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const [t] = await db
    .select({ organizerId: tournaments.organizerId })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);

  if (!t || t.organizerId !== (session.user as any).id) {
    return { error: "Unauthorized." };
  }

  await db.update(tournaments).set({ status, updatedAt: new Date() }).where(eq(tournaments.id, tournamentId));

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/tournaments");
  return { success: true };
}

const teamSchema = z.object({
  name: z.string().min(1).max(80),
});

export async function addTeam(
  tournamentId: string,
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const limit = rateLimit(`add-team:${(session.user as any).id}`, 60, 10 * 60 * 1000);
  if (!limit.allowed) return { error: "Terlalu banyak permintaan. Coba lagi sebentar lagi." };

  const parsed = teamSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: "Nama team tidak valid." };

  const [t] = await db
    .select({ organizerId: tournaments.organizerId, maxTeams: tournaments.maxTeams })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);

  if (!t || t.organizerId !== (session.user as any).id) {
    return { error: "Unauthorized." };
  }

  const currentCount = (
    await db.select({ id: teams.id }).from(teams).where(eq(teams.tournamentId, tournamentId))
  ).length;

  if (currentCount >= (t.maxTeams ?? 24)) {
    return { error: `Batas maksimal ${t.maxTeams ?? 24} team sudah tercapai.` };
  }

  await db.insert(teams).values({ tournamentId, name: parsed.data.name.toUpperCase() });

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return { success: true };
}

export async function deleteTeam(tournamentId: string, teamId: string): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const [t] = await db
    .select({ organizerId: tournaments.organizerId })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);

  if (!t || t.organizerId !== (session.user as any).id) {
    return { error: "Unauthorized." };
  }

  await db.delete(teams).where(and(eq(teams.id, teamId), eq(teams.tournamentId, tournamentId)));
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return { success: true };
}

const matchSchema = z.object({
  matchName: z.string().min(1).max(80),
  roundNumber: z.coerce.number().int().min(1).default(1),
});

export async function addMatch(
  tournamentId: string,
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const limit = rateLimit(`add-match:${(session.user as any).id}`, 60, 10 * 60 * 1000);
  if (!limit.allowed) return { error: "Terlalu banyak permintaan. Coba lagi sebentar lagi." };

  const parsed = matchSchema.safeParse({
    matchName: formData.get("matchName"),
    roundNumber: formData.get("roundNumber") || 1,
  });
  if (!parsed.success) return { error: "Data match tidak valid." };

  const [t] = await db
    .select({ organizerId: tournaments.organizerId })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);

  if (!t || t.organizerId !== (session.user as any).id) {
    return { error: "Unauthorized." };
  }

  await db.insert(matches).values({
    tournamentId,
    matchName: parsed.data.matchName,
    roundNumber: parsed.data.roundNumber,
  });

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return { success: true };
}

export async function deleteMatch(tournamentId: string, matchId: string): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const [t] = await db
    .select({ organizerId: tournaments.organizerId })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);

  if (!t || t.organizerId !== (session.user as any).id) {
    return { error: "Unauthorized." };
  }

  await db.delete(matches).where(and(eq(matches.id, matchId), eq(matches.tournamentId, tournamentId)));
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  return { success: true };
}
