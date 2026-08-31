import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tournaments, teams, matches, creditTransactions, users } from "@/lib/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import DashboardShell from "@/components/DashboardShell";
import TournamentCard from "@/components/TournamentCard";
import CreateTournamentBanner from "@/components/admin/CreateTournamentBanner";
import Reveal from "@/components/Reveal";
import { isUnlimitedCredits } from "@/lib/credits-shared";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[var(--surface)] p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-[var(--muted)]">{label}</p>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
          {icon}
        </span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

const CreditIcon = (
  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
    <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 6.5v7M7.5 8.5a2 2 0 0 1 2-2h1a2 2 0 0 1 0 4h-1a2 2 0 0 0 0 4h1a2 2 0 0 0 2-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
const TrophyIcon = (
  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
    <path d="M6 4h8v4a4 4 0 0 1-8 0V4Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6 5H4a2 2 0 0 0 2 3.5M14 5h2a2 2 0 0 1-2 3.5" stroke="currentColor" strokeWidth="1.3" />
    <path d="M10 12v3M7.5 17h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const ScanIcon = (
  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
    <path d="M3 6V4a1 1 0 0 1 1-1h2M17 6V4a1 1 0 0 0-1-1h-2M3 14v2a1 1 0 0 0 1 1h2M17 14v2a1 1 0 0 1-1 1h-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M4 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export default async function AdminDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = (session.user as any).id as string;

  const [user] = await db
    .select({ username: users.username, email: users.email, role: users.role, planId: users.planId, credits: users.credits })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const rows = await db
    .select({ id: tournaments.id, title: tournaments.title, status: tournaments.status })
    .from(tournaments)
    .where(eq(tournaments.organizerId, userId))
    .orderBy(desc(tournaments.createdAt));

  const withCounts = await Promise.all(
    rows.map(async (t) => {
      const teamList = await db.select({ id: teams.id }).from(teams).where(eq(teams.tournamentId, t.id));
      const matchList = await db.select({ id: matches.id }).from(matches).where(eq(matches.tournamentId, t.id));
      return { ...t, teamCount: teamList.length, matchCount: matchList.length };
    })
  );

  const activeCount = rows.filter((t) => t.status === "live" || t.status === "upcoming").length;

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const scansThisMonth = await db
    .select({ id: creditTransactions.id })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.userId, userId),
        eq(creditTransactions.type, "ocr_usage"),
        gte(creditTransactions.createdAt, startOfMonth)
      )
    );

  const creditsLabel = user && isUnlimitedCredits(user.credits) ? "Unlimited" : String(user?.credits ?? 0);

  return (
    <DashboardShell
      userId={userId}
      title="Dashboard"
      preloadedUser={
        user
          ? { username: user.username, email: user.email, role: user.role, planId: user.planId }
          : undefined
      }
    >
      <div className="mx-auto w-full max-w-5xl">
        <Reveal>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
            Halo, {user?.username ?? "Organizer"}
          </p>
          <h1 className="mb-6 text-2xl font-bold sm:text-3xl">
            Kelola turnamen Free Fire <span className="text-[var(--accent)]">lebih mudah.</span>
          </h1>
        </Reveal>

        <Reveal delayMs={40} className="mb-8">
          <CreateTournamentBanner />
        </Reveal>

        <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Reveal delayMs={80}>
            <StatCard label="Sisa Credits" value={creditsLabel} hint="1 credit = 1 commit hasil" icon={CreditIcon} />
          </Reveal>
          <Reveal delayMs={140}>
            <StatCard label="Turnamen Aktif" value={String(activeCount)} hint={`${rows.length} total dibuat`} icon={TrophyIcon} />
          </Reveal>
          <Reveal delayMs={200}>
            <StatCard label="Scan Bulan Ini" value={String(scansThisMonth.length)} icon={ScanIcon} />
          </Reveal>
        </div>

        <h2 className="mb-4 text-lg font-semibold">Turnamen Kamu</h2>
        {withCounts.length === 0 ? (
          <Reveal>
            <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
              <p className="mb-1 font-medium">Belum ada turnamen</p>
              <p className="text-sm text-[var(--muted)]">
                Buat turnamen pertama kamu di atas — Rankify otomatis hitung poin, klasemen, dan match kill lewat OCR.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {withCounts.map((t, i) => (
              <Reveal key={t.id} delayMs={i * 70}>
                <TournamentCard
                  id={t.id}
                  title={t.title}
                  status={t.status}
                  teamCount={t.teamCount}
                  matchCount={t.matchCount}
                  href={`/admin/tournaments/${t.id}`}
                />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
