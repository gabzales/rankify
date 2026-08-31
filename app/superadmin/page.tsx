import { redirect } from "next/navigation";
import { auth, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { users as usersTable } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import DashboardShell from "@/components/DashboardShell";
import SuperadminTabs from "@/components/superadmin/SuperadminTabs";
import { listUsers, listUsersForCredits } from "@/lib/actions/admin-users";
import { listAllTournaments } from "@/lib/actions/admin-tournaments";
import { getSiteSettings } from "@/lib/actions/site-settings";
import { getPaymentGatewaySettings, listPaymentTransactions } from "@/lib/actions/payment-gateway";
import { maskSecret } from "@/lib/payments/mask";

export const dynamic = "force-dynamic";

export default async function SuperadminPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const admin = await requireAdmin();
  if (!admin) redirect("/admin");

  const [preloadedUser, users, tournaments, settings, creditUsers, pgSettingsRaw, paymentLogs] = await Promise.all([
    db
      .select({ username: usersTable.username, email: usersTable.email, role: usersTable.role, planId: usersTable.planId })
      .from(usersTable)
      .where(eq(usersTable.id, admin.id))
      .limit(1)
      .then((r) => r[0]),
    listUsers(),
    listAllTournaments(),
    getSiteSettings(),
    listUsersForCredits(),
    getPaymentGatewaySettings(),
    listPaymentTransactions(),
  ]);

  // Never send the raw Pakasir API key to the client — it would ride along
  // in the RSC payload (visible via view-source / devtools / React
  // DevTools props) even though the UI only ever displays a masked value.
  // Mask it here, server-side, before it crosses into any client component.
  const pgSettings = { ...pgSettingsRaw, pakasirApiKey: maskSecret(pgSettingsRaw.pakasirApiKey) || null };

  const activeTournaments = tournaments.filter((t) => t.status === "live" || t.status === "upcoming").length;
  const pendingPayments = paymentLogs.filter((p) => p.status === "pending").length;

  return (
    <DashboardShell userId={admin.id} title="Superadmin" preloadedUser={preloadedUser}>
      <div className="mx-auto w-full max-w-5xl">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">Admin Panel</p>
        <h1 className="mb-6 text-2xl font-bold sm:text-3xl">
          Kelola <span className="text-[var(--accent)]">seluruh platform</span> dari sini.
        </h1>

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SummaryCard label="Total Users" value={String(users.length)} />
          <SummaryCard label="Turnamen Aktif" value={String(activeTournaments)} hint={`${tournaments.length} total`} />
          <SummaryCard label="Payment Pending" value={String(pendingPayments)} />
          <SummaryCard
            label="Gateway"
            value={pgSettings.activeGateway === "none" ? "Nonaktif" : "Pakasir"}
            hint={pgSettings.activeGateway !== "none" ? (pgSettings.isLive ? "Live" : "Belum live") : undefined}
          />
        </div>

        <SuperadminTabs
          currentAdminId={admin.id}
          users={users}
          tournaments={tournaments}
          settings={{
            siteName: settings.siteName,
            siteTagline: settings.siteTagline,
            maintenanceMode: settings.maintenanceMode,
            registrationEnabled: settings.registrationEnabled,
          }}
          creditUsers={creditUsers}
          pgSettings={pgSettings}
          paymentLogs={paymentLogs}
        />
      </div>
    </DashboardShell>
  );
}

function SummaryCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[var(--surface)] p-4">
      <p className="text-xs uppercase tracking-wider text-[var(--muted)]">{label}</p>
      <p className="mt-1.5 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>}
    </div>
  );
}
