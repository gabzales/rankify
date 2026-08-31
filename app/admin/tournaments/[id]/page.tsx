import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tournaments, teams, matches, matchResults, users } from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";
import DashboardShell from "@/components/DashboardShell";
import AddTeamForm from "@/components/admin/AddTeamForm";
import AddMatchForm from "@/components/admin/AddMatchForm";
import MatchListItem from "@/components/admin/MatchListItem";
import DeleteTeamButton from "@/components/admin/DeleteTeamButton";
import StatusSelector from "@/components/admin/StatusSelector";
import Leaderboard from "@/components/Leaderboard";
import { getLeaderboard } from "@/lib/actions/match-results";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminTournamentDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const [user] = await db
    .select({ username: users.username, email: users.email, role: users.role, planId: users.planId, credits: users.credits })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) redirect("/login");

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id)).limit(1);
  if (!tournament) notFound();
  if (tournament.organizerId !== userId) redirect("/admin");

  const teamRows = await db.select().from(teams).where(eq(teams.tournamentId, id));
  const matchRows = await db.select().from(matches).where(eq(matches.tournamentId, id));

  const matchIds = matchRows.map((m) => m.id);
  const resultRows =
    matchIds.length > 0
      ? await db.select({ matchId: matchResults.matchId }).from(matchResults).where(inArray(matchResults.matchId, matchIds))
      : [];
  const matchesWithResult = new Set(resultRows.map((r) => r.matchId));

  const leaderboard = await getLeaderboard(id);

  const teamOptions = teamRows.map((t) => ({ id: t.id, name: t.name }));

  return (
    <DashboardShell
      userId={userId}
      title={tournament.title}
      preloadedUser={{ username: user.username, email: user.email, role: user.role, planId: user.planId }}
    >
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <Link href="/admin" className="text-xs text-[var(--muted)] hover:text-[var(--foreground)]">
              ← Dashboard
            </Link>
            <h1 className="mt-1 text-2xl font-bold">{tournament.title}</h1>
            {tournament.description && (
              <p className="mt-1 text-sm text-[var(--muted)]">{tournament.description}</p>
            )}
          </div>
          <StatusSelector tournamentId={id} currentStatus={tournament.status} />
        </div>

        <section className="mb-10 space-y-3">
          <h2 className="text-lg font-semibold">Teams ({teamRows.length}/{tournament.maxTeams})</h2>
          <AddTeamForm tournamentId={id} />
          {teamRows.length > 0 && (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {teamRows.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                >
                  {t.name}
                  <DeleteTeamButton tournamentId={id} teamId={t.id} teamName={t.name} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mb-10 space-y-3">
          <h2 className="text-lg font-semibold">Matches</h2>
          <AddMatchForm tournamentId={id} />
          <div className="space-y-2">
            {matchRows.map((m) => (
              <MatchListItem
                key={m.id}
                tournamentId={id}
                matchId={m.id}
                matchName={m.matchName}
                roundNumber={m.roundNumber}
                hasResult={matchesWithResult.has(m.id)}
                teamOptions={teamOptions}
                userCredits={user.credits}
              />
            ))}
          </div>
        </section>

        <section>
          <Leaderboard tournamentTitle={tournament.title} entries={leaderboard} />
        </section>
      </div>
    </DashboardShell>
  );
}
