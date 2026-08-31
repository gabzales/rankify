import Navbar from "@/components/Navbar";
import TournamentCard from "@/components/TournamentCard";
import { db } from "@/lib/db";
import { tournaments, teams, matches } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function TournamentsPage() {
  const rows = await db
    .select({
      id: tournaments.id,
      title: tournaments.title,
      status: tournaments.status,
    })
    .from(tournaments)
    .where(eq(tournaments.isPublic, true))
    .orderBy(desc(tournaments.createdAt))
    .limit(24);

  const withCounts = await Promise.all(
    rows.map(async (t) => {
      const teamList = await db
        .select({ id: teams.id })
        .from(teams)
        .where(eq(teams.tournamentId, t.id));
      const matchList = await db
        .select({ id: matches.id })
        .from(matches)
        .where(eq(matches.tournamentId, t.id));
      return {
        ...t,
        teamCount: teamList.length,
        matchCount: matchList.length,
      };
    })
  );

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <h1 className="mb-6 text-2xl font-bold">Tournament</h1>
        {withCounts.length === 0 ? (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[var(--muted)]">
            Belum ada turnamen publik. Buat turnamen pertamamu di dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {withCounts.map((t) => (
              <TournamentCard
                key={t.id}
                id={t.id}
                title={t.title}
                status={t.status}
                teamCount={t.teamCount}
                matchCount={t.matchCount}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
