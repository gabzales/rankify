import { cache } from "react";
import { db } from "@/lib/db";
import { plans } from "@/lib/db/schema";
import { asc } from "drizzle-orm";

export type PlanRow = {
  id: string;
  name: string;
  priceMonthly: number;
  maxTournaments: number | null;
  monthlyCredits: number | null;
  features: string[];
  isCustomPricing: boolean;
  sortOrder: number;
};

const DEFAULT_PLANS: Omit<PlanRow, never>[] = [
  {
    id: "free",
    name: "Free Tier",
    priceMonthly: 0,
    maxTournaments: 3,
    monthlyCredits: 2,
    features: ["3 tournament aktif", "2 credit OCR", "Watermark Rankify"],
    isCustomPricing: false,
    sortOrder: 0,
  },
  {
    id: "pro",
    name: "Pro",
    priceMonthly: 15000,
    maxTournaments: null,
    monthlyCredits: 50,
    features: [
      "Turnamen tanpa batas",
      "50 credit OCR / bulan",
      "Bebas iklan di seluruh app",
      "Export tanpa watermark",
    ],
    isCustomPricing: false,
    sortOrder: 1,
  },
  {
    id: "business",
    name: "Business",
    priceMonthly: 80000,
    maxTournaments: null,
    monthlyCredits: null, // unlimited
    features: [
      "Semua fitur Pro",
      "Unlimited AI Scans",
      "Custom branding & sertifikat",
      "Export data Excel (.xlsx)",
      "Sponsor ad-space di Live Link",
    ],
    isCustomPricing: false,
    sortOrder: 2,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceMonthly: 0,
    maxTournaments: null,
    monthlyCredits: null,
    features: [
      "Semua fitur Business",
      "Team Workspace (multi-admin)",
      "OBS Livestream Overlay API",
      "Custom subdomain EO",
      "SLA & priority onboarding",
    ],
    isCustomPricing: true,
    sortOrder: 3,
  },
];

/**
 * Returns all plans, seeding the default 4 tiers into the DB on first call
 * if the table is empty. This lets an admin later edit plans via SQL/future
 * UI without code changes, while giving sensible defaults out of the box.
 *
 * Wrapped in React's cache() so multiple call sites rendered within the
 * same request (e.g. DashboardShell's plan-label lookup + the billing
 * page's own pricing tab, both on /billing) dedupe into a single DB
 * round-trip instead of querying the same 4 rows twice per page load.
 */
export const getPlans = cache(async (): Promise<PlanRow[]> => {
  try {
    const existing = await db.select().from(plans).orderBy(asc(plans.sortOrder));
    if (existing.length > 0) {
      return existing.map((p) => ({ ...p, features: p.features as string[] }));
    }

    await db.insert(plans).values(DEFAULT_PLANS);
    return DEFAULT_PLANS;
  } catch (err) {
    console.error("getPlans() failed, returning static defaults:", err);
    return DEFAULT_PLANS;
  }
});
