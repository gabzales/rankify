import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { tournaments, teams, matches } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import Navbar from "@/components/Navbar";
import TournamentStatus from "@/components/TournamentStatus";
import Leaderboard from "@/components/Leaderboard";
import { getLeaderboard } from "@/lib/actions/match-results";

export const dynamic = "force-dynamic";

export default async function PublicTournamentDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id)).limit(1);
  if (!tournament || !tournament.isPublic) notFound();

  const teamRows = await db.select().from(teams).where(eq(teams.tournamentId, id));
  const matchRows = await db.select().from(matches).where(eq(matches.tournamentId, id));
  const leaderboard = await getLeaderboard(id);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-2xl font-bold">{tournament.title}</h1>
            <TournamentStatus status={tournament.status} />
          </div>
          {tournament.description && (
            <p className="text-sm text-[var(--muted)]">{tournament.description}</p>
          )}
          <p className="mt-2 text-xs text-[var(--muted)]">
            {teamRows.length} teams · {matchRows.length} matches
          </p>
        </div>

        <Leaderboard tournamentTitle={tournament.title} entries={leaderboard} />
      </main>
    </>
  );
}
