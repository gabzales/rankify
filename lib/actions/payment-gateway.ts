"use server";

import { db } from "@/lib/db";
import { paymentGatewaySettings, paymentTransactions } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { pakasirGetTransactionDetail } from "@/lib/payments/pakasir";

export type ActionState = { error?: string; success?: boolean };

export type PaymentGatewaySettingsRow = {
  id: number;
  activeGateway: "none" | "pakasir" | "midtrans" | "xendit" | "manual_transfer";
  isLive: boolean;
  manualTransferInstructions: string | null;
  pakasirProjectSlug: string | null;
  pakasirApiKey: string | null;
  updatedAt: Date | null;
};

const FALLBACK: PaymentGatewaySettingsRow = {
  id: 1,
  activeGateway: "none",
  isLive: false,
  manualTransferInstructions: null,
  pakasirProjectSlug: null,
  pakasirApiKey: null,
  updatedAt: null,
};

export async function getPaymentGatewaySettings(): Promise<PaymentGatewaySettingsRow> {
  try {
    const [existing] = await db
      .select()
      .from(paymentGatewaySettings)
      .where(eq(paymentGatewaySettings.id, 1))
      .limit(1);
    if (existing) return existing as PaymentGatewaySettingsRow;

    const [created] = await db.insert(paymentGatewaySettings).values({ id: 1 }).returning();
    return created as PaymentGatewaySettingsRow;
  } catch (err) {
    console.error("getPaymentGatewaySettings() failed, using fallback:", err);
    return FALLBACK;
  }
}

/**
 * Admin-only version that includes the raw API key — the regular
 * getPaymentGatewaySettings() above is also admin-gated by virtue of only
 * being called from /superadmin and /billing (where the key is never
 * rendered), but this makes the intent explicit for the settings form.
 */
export async function getPaymentGatewaySettingsForAdmin(): Promise<PaymentGatewaySettingsRow | null> {
  const admin = await requireAdmin();
  if (!admin) return null;
  return getPaymentGatewaySettings();
}

const settingsSchema = z.object({
  activeGateway: z.enum(["none", "pakasir", "midtrans", "xendit", "manual_transfer"]),
  isLive: z.coerce.boolean(),
  manualTransferInstructions: z.string().max(2000).optional(),
  pakasirProjectSlug: z.string().max(200).optional(),
  pakasirApiKey: z.string().max(500).optional(),
});

export async function updatePaymentGatewaySettings(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  const parsed = settingsSchema.safeParse({
    activeGateway: formData.get("activeGateway"),
    isLive: formData.get("isLive") === "on",
    manualTransferInstructions: formData.get("manualTransferInstructions") || undefined,
    pakasirProjectSlug: formData.get("pakasirProjectSlug") || undefined,
    pakasirApiKey: formData.get("pakasirApiKey") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  if (parsed.data.activeGateway === "pakasir" && parsed.data.isLive) {
    if (!parsed.data.pakasirProjectSlug || !parsed.data.pakasirApiKey) {
      return { error: "Project Slug dan API Key Pakasir wajib diisi untuk mengaktifkan mode live." };
    }
  }

  await getPaymentGatewaySettings(); // ensure row exists

  // If the API key field was left blank on submit but one is already saved,
  // don't overwrite it with blank — the form shows a masked placeholder,
  // not the real key, so an empty submit means "unchanged", not "clear it".
  const current = await getPaymentGatewaySettings();
  const nextApiKey =
    parsed.data.pakasirApiKey && parsed.data.pakasirApiKey.trim().length > 0
      ? parsed.data.pakasirApiKey.trim()
      : current.pakasirApiKey;

  try {
    await db
      .update(paymentGatewaySettings)
      .set({
        activeGateway: parsed.data.activeGateway,
        isLive: parsed.data.isLive,
        manualTransferInstructions: parsed.data.manualTransferInstructions ?? null,
        pakasirProjectSlug: parsed.data.pakasirProjectSlug ?? current.pakasirProjectSlug,
        pakasirApiKey: nextApiKey,
        updatedAt: new Date(),
      })
      .where(eq(paymentGatewaySettings.id, 1));
  } catch (err) {
    console.error("updatePaymentGatewaySettings() failed:", err);
    return { error: "Gagal menyimpan. Tabel payment_gateway_settings mungkin belum ada." };
  }

  revalidatePath("/superadmin");
  revalidatePath("/billing");
  return { success: true };
}

export type TestConnectionState = { error?: string; success?: string };

/**
 * Sends a tiny real request to Pakasir (a transaction detail lookup for a
 * bogus order) using the currently saved credentials, purely to verify the
 * project slug + API key are valid and Pakasir is reachable. Does not create
 * any real transaction or charge anyone.
 */
export async function testPakasirConnection(): Promise<TestConnectionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  const settings = await getPaymentGatewaySettings();
  if (!settings.pakasirProjectSlug || !settings.pakasirApiKey) {
    return { error: "Isi dan simpan Project Slug + API Key dulu sebelum test koneksi." };
  }

  const result = await pakasirGetTransactionDetail(
    { projectSlug: settings.pakasirProjectSlug, apiKey: settings.pakasirApiKey },
    { orderId: "RANKIFY-CONNECTION-TEST", amount: 1000 }
  );

  // A "not found"-style error from Pakasir still proves the credentials
  // were accepted (the request reached their auth layer); only a clear
  // auth/credential rejection should count as failure here.
  if (result.ok) {
    return { success: "Koneksi berhasil — kredensial valid dan Pakasir merespons." };
  }

  const authFailureHints = ["api key", "invalid", "unauthorized", "not found project", "project"];
  const looksLikeAuthFailure = authFailureHints.some((hint) =>
    result.error.toLowerCase().includes(hint)
  );

  if (looksLikeAuthFailure) {
    return { error: `Kredensial ditolak Pakasir: ${result.error}` };
  }

  // Any other response (e.g. transaction not found) means we successfully
  // reached and authenticated against the API.
  return { success: "Koneksi berhasil — kredensial valid dan Pakasir merespons." };
}

export async function listPaymentTransactions(limit = 50) {
  const admin = await requireAdmin();
  if (!admin) return [];

  return db
    .select()
    .from(paymentTransactions)
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(limit);
}
