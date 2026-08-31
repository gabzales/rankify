"use server";

import { db } from "@/lib/db";
import { paymentTransactions, users, creditTransactions } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq, ne, and } from "drizzle-orm";
import { getPaymentGatewaySettings } from "@/lib/actions/payment-gateway";
import { getPlans } from "@/lib/actions/plans";
import { pakasirCreateTransaction } from "@/lib/payments/pakasir";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";
import { getCreditPackage } from "@/lib/credit-packages";
import { UNLIMITED_CREDITS } from "@/lib/credits-shared";
import { adjustUserCreditsAtomic } from "@/lib/actions/credits";

export type CreatePaymentState =
  | { error: string }
  | {
      success: true;
      orderId: string;
      paymentNumber: string;
      paymentMethod: string;
      totalPayment: number;
      expiredAt: string;
    };

/**
 * Starts a plan purchase: creates our own payment_transactions row, then
 * asks Pakasir to generate a QRIS/VA payment number for it. The actual
 * credit/plan grant only happens later, when the webhook (or a manual
 * status check) confirms the transaction is "completed" — never here.
 */
export async function createPlanPurchase(planId: string): Promise<CreatePaymentState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };
  const userId = (session.user as any).id as string;

  const ip = await getClientIp();
  const limit = rateLimit(`create-payment:${userId}:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.allowed) return { error: "Terlalu banyak percobaan. Coba lagi nanti." };

  const settings = await getPaymentGatewaySettings();
  if (settings.activeGateway !== "pakasir") {
    return { error: "Pembayaran online belum aktif. Hubungi admin." };
  }
  if (!settings.isLive) {
    return { error: "Payment gateway sedang dalam mode nonaktif (belum live)." };
  }
  if (!settings.pakasirProjectSlug || !settings.pakasirApiKey) {
    return { error: "Payment gateway belum dikonfigurasi lengkap oleh admin." };
  }

  const plans = await getPlans();
  const plan = plans.find((p) => p.id === planId);
  if (!plan) return { error: "Plan tidak ditemukan." };
  if (plan.isCustomPricing) return { error: "Plan ini butuh kontak manual, bukan pembayaran online." };
  if (plan.priceMonthly <= 0) return { error: "Plan ini gratis, tidak perlu pembayaran." };

  const orderId = `RANKIFY-${userId.slice(0, 8)}-${Date.now()}`;

  const result = await pakasirCreateTransaction(
    { projectSlug: settings.pakasirProjectSlug, apiKey: settings.pakasirApiKey },
    { orderId, amount: plan.priceMonthly, method: "qris" }
  );

  if (!result.ok) {
    return { error: `Gagal membuat pembayaran: ${result.error}` };
  }

  await db.insert(paymentTransactions).values({
    userId,
    gateway: "pakasir",
    orderId,
    amount: plan.priceMonthly,
    planId: plan.id,
    // monthlyCredits === null means "unlimited" for a paid plan (e.g.
    // Business) — store the -1 sentinel so applyCompletedPayment() knows to
    // *set* the balance to unlimited rather than skip granting credits
    // entirely (null would otherwise be indistinguishable from "no credits
    // included in this plan").
    creditsGranted: plan.monthlyCredits === null ? UNLIMITED_CREDITS : plan.monthlyCredits,
    status: "pending",
    paymentMethod: result.payment.payment_method,
  });

  return {
    success: true,
    orderId,
    paymentNumber: result.payment.payment_number,
    paymentMethod: result.payment.payment_method,
    totalPayment: result.payment.total_payment,
    expiredAt: result.payment.expired_at,
  };
}

/**
 * Starts a one-off credit top-up purchase (no plan change) — same flow as
 * createPlanPurchase but for a fixed CREDIT_PACKAGES entry. planId is left
 * unset on the transaction row, so applyCompletedPayment() only grants
 * credits and never touches the user's plan.
 */
export async function createCreditTopUp(packageId: string): Promise<CreatePaymentState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };
  const userId = (session.user as any).id as string;

  const ip = await getClientIp();
  const limit = rateLimit(`create-payment:${userId}:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.allowed) return { error: "Terlalu banyak percobaan. Coba lagi nanti." };

  const settings = await getPaymentGatewaySettings();
  if (settings.activeGateway !== "pakasir") {
    return { error: "Pembayaran online belum aktif. Hubungi admin." };
  }
  if (!settings.isLive) {
    return { error: "Payment gateway sedang dalam mode nonaktif (belum live)." };
  }
  if (!settings.pakasirProjectSlug || !settings.pakasirApiKey) {
    return { error: "Payment gateway belum dikonfigurasi lengkap oleh admin." };
  }

  const pkg = getCreditPackage(packageId);
  if (!pkg) return { error: "Paket credit tidak ditemukan." };

  const orderId = `RANKIFY-TOPUP-${userId.slice(0, 8)}-${Date.now()}`;

  const result = await pakasirCreateTransaction(
    { projectSlug: settings.pakasirProjectSlug, apiKey: settings.pakasirApiKey },
    { orderId, amount: pkg.price, method: "qris" }
  );

  if (!result.ok) {
    return { error: `Gagal membuat pembayaran: ${result.error}` };
  }

  await db.insert(paymentTransactions).values({
    userId,
    gateway: "pakasir",
    orderId,
    amount: pkg.price,
    planId: null,
    creditsGranted: pkg.credits,
    status: "pending",
    paymentMethod: result.payment.payment_method,
  });

  return {
    success: true,
    orderId,
    paymentNumber: result.payment.payment_number,
    paymentMethod: result.payment.payment_method,
    totalPayment: result.payment.total_payment,
    expiredAt: result.payment.expired_at,
  };
}

/**
 * Applies the effects of a completed payment: sets the user's plan and
 * grants the plan's monthly credits. Idempotent — safe to call more than
 * once for the same transaction (checks current status first).
 */
/**
 * Applies the effects of a completed payment: sets the user's plan and
 * grants credits. Idempotent and race-safe — the status transition to
 * "completed" happens in a single UPDATE ... WHERE status != 'completed',
 * so if Pakasir (or our own code) fires the webhook more than once for the
 * same order — which payment gateways routinely do on retry — only the
 * first call ever passes the guard and grants anything. A second call is a
 * harmless no-op, not a double credit.
 */
export async function applyCompletedPayment(orderId: string): Promise<{ error?: string; success?: boolean }> {
  const [claimed] = await db
    .update(paymentTransactions)
    .set({ status: "completed", completedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(paymentTransactions.orderId, orderId), ne(paymentTransactions.status, "completed")))
    .returning();

  if (!claimed) {
    // Either the order doesn't exist, or another call already claimed and
    // completed it (e.g. a retried webhook) — both are safe to no-op here.
    const [existing] = await db
      .select({ id: paymentTransactions.id })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.orderId, orderId))
      .limit(1);
    return existing ? { success: true } : { error: "Transaksi tidak ditemukan." };
  }

  const txn = claimed;

  if (txn.planId) {
    await db.update(users).set({ planId: txn.planId, updatedAt: new Date() }).where(eq(users.id, txn.userId));
  }

  if (txn.creditsGranted === UNLIMITED_CREDITS) {
    // Plan grants unlimited credits (e.g. Business) — this is an absolute
    // state, not a delta, so set it directly rather than adding -1.
    await db.update(users).set({ credits: UNLIMITED_CREDITS, updatedAt: new Date() }).where(eq(users.id, txn.userId));
    await db.insert(creditTransactions).values({
      userId: txn.userId,
      type: "purchase",
      amount: 0,
      balanceAfter: UNLIMITED_CREDITS,
      note: `Beli plan ${txn.planId} — unlimited credits (order ${txn.orderId})`,
    });
  } else if (txn.creditsGranted != null) {
    const newBalance = await adjustUserCreditsAtomic(txn.userId, txn.creditsGranted);
    if (newBalance != null) {
      await db.insert(creditTransactions).values({
        userId: txn.userId,
        type: "purchase",
        amount: txn.creditsGranted,
        balanceAfter: newBalance,
        note: txn.planId
          ? `Beli plan ${txn.planId} (order ${txn.orderId})`
          : `Top up ${txn.creditsGranted} credit (order ${txn.orderId})`,
      });
    }
  }

  return { success: true };
}
