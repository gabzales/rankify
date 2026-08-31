"use server";

import { db } from "@/lib/db";
import { matches, matchResults, teams, tournaments } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq, and, inArray } from "drizzle-orm";
import { scoreRows, buildLeaderboard, type PointSystem, type OcrRow } from "@/lib/scoring";
import { revalidatePath } from "next/cache";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";
import { deductOcrCredit } from "@/lib/actions/credits";

export type CommitState = { error?: string; success?: boolean };

/**
 * Commits reviewed/edited OCR rows as the final match result.
 * Rows must already carry a resolved teamId (matched by organizer during review).
 */
export async function commitMatchResult(
  matchId: string,
  rows: (OcrRow & { teamId: string })[]
): Promise<CommitState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const userId = (session.user as any).id as string;
  const ip = await getClientIp();

  // 30 commits per user per 10 minutes — well above any legitimate organizer's
  // pace, but stops a compromised/scripted session from hammering the DB.
  const limit = rateLimit(`commit:${userId}:${ip}`, 30, 10 * 60 * 1000);
  if (!limit.allowed) {
    return { error: "Terlalu banyak permintaan. Coba lagi sebentar lagi." };
  }

  const [match] = await db
    .select({
      id: matches.id,
      tournamentId: matches.tournamentId,
    })
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match) return { error: "Match tidak ditemukan." };

  const [tournament] = await db
    .select({ organizerId: tournaments.organizerId, pointSystem: tournaments.pointSystem })
    .from(tournaments)
    .where(eq(tournaments.id, match.tournamentId))
    .limit(1);

  if (!tournament) return { error: "Tournament tidak ditemukan." };
  if (tournament.organizerId !== userId) {
    return { error: "Unauthorized." };
  }

  if (rows.length === 0) return { error: "Tidak ada data untuk disimpan." };
  if (rows.length > 100) return { error: "Terlalu banyak baris dalam satu match." };

  const ranks = new Set<number>();
  const teamIds = new Set<string>();
  for (const r of rows) {
    if (ranks.has(r.rank)) return { error: `Rank ${r.rank} duplikat.` };
    ranks.add(r.rank);
    if (!r.teamName?.trim()) return { error: "Ada team dengan nama kosong." };
    if (r.kills < 0 || r.kills > 500) return { error: "Jumlah kills tidak wajar." };
    if (r.rank < 1 || r.rank > 100) return { error: "Rank tidak valid." };
    if (!r.teamId) return { error: `Team "${r.teamName}" belum di-assign ke team terdaftar.` };
    teamIds.add(r.teamId);
  }

  // Verify every referenced teamId actually belongs to THIS tournament.
  // Without this check, an organizer could submit a teamId belonging to a
  // different tournament (theirs or someone else's) since only the client
  // constrained the <select> options — server must re-verify.
  const ownedTeams = await db
    .select({ id: teams.id })
    .from(teams)
    .where(and(eq(teams.tournamentId, match.tournamentId), inArray(teams.id, Array.from(teamIds))));

  if (ownedTeams.length !== teamIds.size) {
    return { error: "Salah satu team tidak terdaftar di tournament ini." };
  }

  // Only charge a credit the FIRST time this match gets a result — re-editing
  // an already-scored match (organizer fixing a typo) shouldn't cost twice.
  const [existingResult] = await db
    .select({ id: matchResults.id })
    .from(matchResults)
    .where(eq(matchResults.matchId, matchId))
    .limit(1);

  if (!existingResult) {
    const creditResult = await deductOcrCredit(userId, `OCR scan untuk match ${matchId}`);
    if (creditResult.error) {
      return { error: creditResult.error };
    }
  }

  const scored = scoreRows(rows, tournament.pointSystem as PointSystem);

  // upsert-like: delete existing results for this match, then insert fresh
  await db.delete(matchResults).where(eq(matchResults.matchId, matchId));

  await db.insert(matchResults).values(
    scored.map((s, i) => ({
      matchId,
      teamId: rows[i].teamId,
      rank: s.rank,
      kills: s.kills,
      placementPoints: s.placementPoints,
      killPoints: s.killPoints,
      totalPoints: s.totalPoints,
    }))
  );

  revalidatePath(`/tournaments/${match.tournamentId}`);
  revalidatePath(`/admin/tournaments/${match.tournamentId}`);

  return { success: true };
}

/**
 * Fetches the aggregated public leaderboard for a tournament.
 */
export async function getLeaderboard(tournamentId: string) {
  const tournamentMatches = await db
    .select({ id: matches.id })
    .from(matches)
    .where(eq(matches.tournamentId, tournamentId));

  const matchIds = tournamentMatches.map((m) => m.id);
  if (matchIds.length === 0) return [];

  const rows = await db
    .select({
      teamId: matchResults.teamId,
      teamName: teams.name,
      rank: matchResults.rank,
      kills: matchResults.kills,
      totalPoints: matchResults.totalPoints,
    })
    .from(matchResults)
    .innerJoin(teams, eq(matchResults.teamId, teams.id))
    .where(inArray(matchResults.matchId, matchIds));

  return buildLeaderboard(rows);
}
