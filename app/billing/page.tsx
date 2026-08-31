import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import DashboardShell from "@/components/DashboardShell";
import CreditBalanceCard from "@/components/billing/CreditBalanceCard";
import BillingTabs from "@/components/billing/BillingTabs";
import Reveal from "@/components/Reveal";
import { getPlans } from "@/lib/actions/plans";
import { getPaymentGatewaySettings } from "@/lib/actions/payment-gateway";
import { getUserCreditHistory } from "@/lib/actions/credits";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = (session.user as any).id as string;

  const [user] = await db
    .select({ username: users.username, email: users.email, role: users.role, credits: users.credits, planId: users.planId })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) redirect("/login");

  const [plans, pgSettings, creditHistory] = await Promise.all([
    getPlans(),
    getPaymentGatewaySettings(),
    getUserCreditHistory(userId, 30),
  ]);
  const currentPlan = plans.find((p) => p.id === user.planId) ?? plans[0];
  const paymentGatewayActive = pgSettings.activeGateway === "pakasir" && pgSettings.isLive;

  return (
    <DashboardShell
      userId={userId}
      title="Billing"
      preloadedUser={{ username: user.username, email: user.email, role: user.role, planId: user.planId }}
    >
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="mb-1 text-xl font-bold">Kelola Plan &amp; Saldo Credits</h1>
        <p className="mb-8 text-sm text-[var(--muted)]">
          Pantau penggunaan, top up credit, dan lihat riwayat transaksi.
        </p>

        <Reveal className="mb-10">
          <CreditBalanceCard
            credits={user.credits}
            planName={currentPlan.name}
            monthlyCredits={currentPlan.monthlyCredits}
          />
        </Reveal>

        {pgSettings.activeGateway === "none" && (
          <div className="mb-8 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300">
            Pembayaran online belum aktif. Upgrade plan atau top up saat ini hanya bisa diproses
            manual oleh admin — hubungi Customer Service untuk info lebih lanjut.
          </div>
        )}
        {pgSettings.activeGateway === "pakasir" && !pgSettings.isLive && (
          <div className="mb-8 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300">
            Payment gateway Pakasir sudah dikonfigurasi tapi belum diaktifkan admin.
          </div>
        )}

        <Reveal>
          <BillingTabs
            plans={plans}
            currentPlanId={user.planId}
            paymentGatewayActive={paymentGatewayActive}
            creditHistory={creditHistory}
          />
        </Reveal>
      </div>
    </DashboardShell>
  );
}
