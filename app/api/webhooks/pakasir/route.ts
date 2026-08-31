import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentTransactions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getPaymentGatewaySettings } from "@/lib/actions/payment-gateway";
import { applyCompletedPayment } from "@/lib/actions/payments";
import { pakasirGetTransactionDetail } from "@/lib/payments/pakasir";
import { rateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/get-ip";

/**
 * Receives Pakasir's payment webhook. Per Pakasir's own docs, the webhook
 * body itself isn't cryptographically signed, so we never trust it blindly —
 * we always re-verify the transaction status by calling their Transaction
 * Detail API ourselves before crediting anything. The webhook is only used
 * as a "hey, check this order" trigger.
 *
 * This endpoint is necessarily public/unauthenticated (Pakasir can't log
 * in), so it's also rate-limited per IP — otherwise anyone who guesses a
 * valid order_id format could spam it to force repeated outbound calls to
 * Pakasir's API on our dime.
 */
export async function POST(req: NextRequest) {
  const ip = await getClientIp();
  const limit = rateLimit(`pakasir-webhook:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const payload = body as {
    order_id?: string;
    amount?: number;
    project?: string;
    status?: string;
  };

  if (!payload.order_id || typeof payload.amount !== "number") {
    return NextResponse.json({ error: "Missing order_id or amount" }, { status: 400 });
  }

  const [txn] = await db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.orderId, payload.order_id))
    .limit(1);

  if (!txn) {
    // Don't leak whether an order exists to an unauthenticated caller beyond
    // a generic 404 — nothing more specific needed here.
    return NextResponse.json({ error: "Unknown order" }, { status: 404 });
  }

  // Always store the raw payload for audit/debugging regardless of outcome.
  await db
    .update(paymentTransactions)
    .set({ rawWebhookPayload: payload, updatedAt: new Date() })
    .where(eq(paymentTransactions.orderId, payload.order_id));

  const settings = await getPaymentGatewaySettings();
  if (!settings.pakasirProjectSlug || !settings.pakasirApiKey) {
    console.error("Pakasir webhook received but gateway credentials are not configured.");
    return NextResponse.json({ error: "Gateway not configured" }, { status: 500 });
  }

  // Re-verify with Pakasir directly rather than trusting the webhook body.
  const detail = await pakasirGetTransactionDetail(
    { projectSlug: settings.pakasirProjectSlug, apiKey: settings.pakasirApiKey },
    { orderId: txn.orderId, amount: txn.amount }
  );

  if (!detail.ok) {
    console.error("Failed to verify Pakasir transaction after webhook:", detail.error);
    return NextResponse.json({ error: "Verification failed" }, { status: 502 });
  }

  if (detail.transaction.amount !== txn.amount) {
    console.error(`Amount mismatch for order ${txn.orderId}: expected ${txn.amount}, got ${detail.transaction.amount}`);
    return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
  }

  if (detail.transaction.status === "completed") {
    const result = await applyCompletedPayment(txn.orderId);
    if (result.error) {
      console.error("applyCompletedPayment failed:", result.error);
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    return NextResponse.json({ ok: true, status: "completed" });
  }

  // Any other status (pending/failed/cancelled/expired) — just record it,
  // no credit/plan changes.
  await db
    .update(paymentTransactions)
    .set({ status: detail.transaction.status, updatedAt: new Date() })
    .where(eq(paymentTransactions.orderId, txn.orderId));

  return NextResponse.json({ ok: true, status: detail.transaction.status });
}
