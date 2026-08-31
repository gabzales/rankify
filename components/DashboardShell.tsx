import Link from "next/link";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import DashboardSidebar from "./DashboardSidebar";
import { getPlans } from "@/lib/actions/plans";

type ShellUser = {
  username: string;
  email: string;
  role: string;
  planId: string;
};

export default async function DashboardShell({
  userId,
  title,
  preloadedUser,
  children,
}: {
  userId: string;
  title: string;
  /** Pass this if the parent page already fetched the user row, to skip a duplicate DB query. */
  preloadedUser?: ShellUser;
  children: React.ReactNode;
}) {
  const user =
    preloadedUser ??
    (
      await db
        .select({
          username: users.username,
          email: users.email,
          role: users.role,
          planId: users.planId,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
    )[0];

  const isAdmin = user?.role === "admin";
  // Plan names live in the `plans` DB table (editable), not a hardcoded
  // map here — fetching from the same source /billing uses keeps the
  // sidebar badge from silently going stale if a plan is ever renamed.
  const plans = await getPlans();
  const planLabel = plans.find((p) => p.id === user?.planId)?.name ?? user?.planId ?? "Free Tier";
  // Never show the "Upgrade ke Pro" upsell inside the admin's own ops
  // console — nagging the site operator to upgrade their personal plan
  // while they're managing everyone else's billing is out of place.
  const showUpgrade = !isAdmin && (!user?.planId || user.planId === "free");

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar
        isAdmin={isAdmin}
        username={user?.username ?? "Organizer"}
        email={user?.email ?? ""}
        planLabel={planLabel}
      />

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[var(--surface)]/50 py-3 pl-14 pr-4 shadow-sm shadow-black/20 backdrop-blur-2xl backdrop-saturate-150 sm:pl-6 sm:pr-6">
          <p className="text-sm font-medium text-[var(--muted)]">
            <span className="text-[var(--foreground)]">Rankify</span> / {title}
          </p>
          {showUpgrade && (
            <Link
              href="/billing"
              className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-opacity hover:opacity-90"
            >
              Upgrade ke Pro
            </Link>
          )}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
