"use server";

import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type ActionState = { error?: string; success?: boolean };

export type SiteSettingsRow = {
  id: number;
  siteName: string;
  siteTagline: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  defaultPointSystem: unknown;
  updatedAt: Date | null;
};

const FALLBACK_SETTINGS: SiteSettingsRow = {
  id: 1,
  siteName: "Rankify",
  siteTagline: "Aplikasi Hitung Poin Turnamen Free Fire Otomatis.",
  maintenanceMode: false,
  registrationEnabled: true,
  defaultPointSystem: {
    placement: { "1": 12, "2": 9, "3": 8, "4": 7, "5": 6, "6": 5, "7": 4, "8": 3, "9": 2, "10": 1 },
    killPoint: 1,
  },
  updatedAt: null,
};

/**
 * Reads the global site settings singleton row, creating it if this is the
 * first read. Falls back to safe defaults (registration ON, maintenance OFF)
 * if the site_settings table doesn't exist yet — e.g. schema migrations
 * haven't been pushed to this database yet — so a missing table can never
 * turn into a 500 that blocks login/register for every visitor.
 */
export async function getSiteSettings(): Promise<SiteSettingsRow> {
  try {
    const [existing] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    if (existing) return existing;

    // lazily create the singleton row on first read
    const [created] = await db.insert(siteSettings).values({ id: 1 }).returning();
    return created;
  } catch (err) {
    console.error(
      "getSiteSettings() failed — falling back to defaults. Run `npx drizzle-kit push` if the site_settings table is missing.",
      err
    );
    return FALLBACK_SETTINGS;
  }
}

const settingsSchema = z.object({
  siteName: z.string().min(1).max(60),
  siteTagline: z.string().max(200).optional(),
  maintenanceMode: z.coerce.boolean(),
  registrationEnabled: z.coerce.boolean(),
});

export async function updateSiteSettings(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  const parsed = settingsSchema.safeParse({
    siteName: formData.get("siteName"),
    siteTagline: formData.get("siteTagline") || undefined,
    maintenanceMode: formData.get("maintenanceMode") === "on",
    registrationEnabled: formData.get("registrationEnabled") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  await getSiteSettings(); // ensure row exists

  try {
    await db
      .update(siteSettings)
      .set({
        siteName: parsed.data.siteName,
        siteTagline: parsed.data.siteTagline ?? "",
        maintenanceMode: parsed.data.maintenanceMode,
        registrationEnabled: parsed.data.registrationEnabled,
        updatedAt: new Date(),
      })
      .where(eq(siteSettings.id, 1));
  } catch (err) {
    console.error("updateSiteSettings() failed:", err);
    return { error: "Gagal menyimpan. Tabel site_settings mungkin belum ada — jalankan drizzle-kit push." };
  }

  revalidatePath("/superadmin");
  revalidatePath("/");
  revalidatePath("/register");
  return { success: true };
}
