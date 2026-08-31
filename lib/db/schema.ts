import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  boolean,
  primaryKey,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────
export const tournamentStatusEnum = pgEnum("tournament_status", [
  "draft",
  "upcoming",
  "live",
  "finished",
  "archived",
]);

export const themeEnum = pgEnum("theme", [
  "mono",
  "lime",
  "cyan",
  "purple",
  "red",
  "blue",
  "orange",
]);

export const creditTransactionTypeEnum = pgEnum("credit_transaction_type", [
  "admin_grant", // admin manually added credits
  "signup_bonus", // free credits on registration
  "ocr_usage", // spent on running OCR
  "purchase", // bought via payment gateway (future)
]);

export const paymentGatewayEnum = pgEnum("payment_gateway", [
  "none",
  "pakasir",
  "midtrans",
  "xendit",
  "manual_transfer",
]);

export const paymentTransactionStatusEnum = pgEnum("payment_transaction_status", [
  "pending",
  "completed",
  "failed",
  "cancelled",
  "expired",
]);


// ─────────────────────────────────────────────
// Users (Auth.js credentials-based)
// ─────────────────────────────────────────────
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  avatarUrl: text("avatar_url"),
  theme: themeEnum("theme").notNull().default("blue"),
  role: text("role").notNull().default("organizer"), // organizer | admin
  suspended: boolean("suspended").notNull().default(false),
  credits: integer("credits").notNull().default(2), // free tier starts with 2, mirrors GridPlay's free tier
  planId: text("plan_id").notNull().default("free"), // references plans.id (not a FK — plans are static/seedable)
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// ─────────────────────────────────────────────
// Plans (static tiers, seeded — not user-editable via UI yet)
// ─────────────────────────────────────────────
export const plans = pgTable("plans", {
  id: text("id").primaryKey(), // "free" | "pro" | "business" | "enterprise"
  name: text("name").notNull(),
  priceMonthly: integer("price_monthly").notNull().default(0), // in IDR, 0 = free/custom
  maxTournaments: integer("max_tournaments"), // null = unlimited
  monthlyCredits: integer("monthly_credits"), // null = unlimited
  features: jsonb("features").notNull().default([]), // string[] shown on billing page
  isCustomPricing: boolean("is_custom_pricing").notNull().default(false), // true for Enterprise "Kustom"
  sortOrder: integer("sort_order").notNull().default(0),
});

// ─────────────────────────────────────────────
// Credit Transactions (audit log of every credit change)
// ─────────────────────────────────────────────
export const creditTransactions = pgTable("credit_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: creditTransactionTypeEnum("type").notNull(),
  amount: integer("amount").notNull(), // positive = credited, negative = spent
  balanceAfter: integer("balance_after").notNull(),
  note: text("note"), // e.g. "Admin grant by <username>", "OCR scan on match X"
  createdByAdminId: uuid("created_by_admin_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// ─────────────────────────────────────────────
// Payment Gateway Settings (global, singleton row)
// Credentials are stored here (admin-managed via /superadmin), not in env
// vars, so they can be rotated from the dashboard without a redeploy.
// ─────────────────────────────────────────────
export const paymentGatewaySettings = pgTable("payment_gateway_settings", {
  id: integer("id").primaryKey().default(1),
  activeGateway: paymentGatewayEnum("active_gateway").notNull().default("none"),
  isLive: boolean("is_live").notNull().default(false), // false = disabled, true = accepting real payments
  manualTransferInstructions: text("manual_transfer_instructions"), // shown if gateway = manual_transfer
  // Pakasir credentials
  pakasirProjectSlug: text("pakasir_project_slug"),
  pakasirApiKey: text("pakasir_api_key"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// ─────────────────────────────────────────────
// Payment Transactions (log of every payment attempt through any gateway)
// ─────────────────────────────────────────────
export const paymentTransactions = pgTable("payment_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  gateway: paymentGatewayEnum("gateway").notNull(),
  orderId: text("order_id").notNull().unique(), // our own generated order id, sent to the gateway
  amount: integer("amount").notNull(), // in IDR
  planId: text("plan_id"), // which plan this purchase was for, if applicable
  creditsGranted: integer("credits_granted"), // how many credits this purchase should grant on completion
  status: paymentTransactionStatusEnum("status").notNull().default("pending"),
  paymentMethod: text("payment_method"), // e.g. "qris", "bri_va" — filled in once known
  rawWebhookPayload: jsonb("raw_webhook_payload"), // last webhook body received, for debugging
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});



// ─────────────────────────────────────────────
// Tournaments
// ─────────────────────────────────────────────
export const tournaments = pgTable("tournaments", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizerId: uuid("organizer_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  status: tournamentStatusEnum("status").notNull().default("draft"),
  startDate: timestamp("start_date", { withTimezone: true }),
  endDate: timestamp("end_date", { withTimezone: true }),
  // { placement: { "1": 12, "2": 9, ... }, killPoint: 1 }
  pointSystem: jsonb("point_system")
    .notNull()
    .default({ placement: { "1": 12, "2": 9, "3": 8, "4": 7, "5": 6, "6": 5, "7": 4, "8": 3, "9": 2, "10": 1 }, killPoint: 1 }),
  maxTeams: integer("max_teams").default(24),
  isPublic: boolean("is_public").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// ─────────────────────────────────────────────
// Teams
// ─────────────────────────────────────────────
export const teams = pgTable("teams", {
  id: uuid("id").primaryKey().defaultRandom(),
  tournamentId: uuid("tournament_id")
    .notNull()
    .references(() => tournaments.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// ─────────────────────────────────────────────
// Matches
// ─────────────────────────────────────────────
export const matches = pgTable("matches", {
  id: uuid("id").primaryKey().defaultRandom(),
  tournamentId: uuid("tournament_id")
    .notNull()
    .references(() => tournaments.id, { onDelete: "cascade" }),
  matchName: text("match_name").notNull(),
  roundNumber: integer("round_number").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// ─────────────────────────────────────────────
// Match Results
// ─────────────────────────────────────────────
export const matchResults = pgTable(
  "match_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    rank: integer("rank").notNull(),
    kills: integer("kills").notNull().default(0),
    placementPoints: integer("placement_points").notNull().default(0),
    killPoints: integer("kill_points").notNull().default(0),
    totalPoints: integer("total_points").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => ({
    // one result row per team per match
    uniqueMatchTeam: primaryKey({
      name: "match_team_unique",
      columns: [t.matchId, t.teamId],
    }),
  })
);

// ─────────────────────────────────────────────
// Site Settings (global, singleton row)
// ─────────────────────────────────────────────
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  siteName: text("site_name").notNull().default("Rankify"),
  siteTagline: text("site_tagline").notNull().default(
    "Aplikasi Hitung Poin Turnamen Free Fire Otomatis."
  ),
  maintenanceMode: boolean("maintenance_mode").notNull().default(false),
  registrationEnabled: boolean("registration_enabled").notNull().default(true),
  defaultPointSystem: jsonb("default_point_system")
    .notNull()
    .default({ placement: { "1": 12, "2": 9, "3": 8, "4": 7, "5": 6, "6": 5, "7": 4, "8": 3, "9": 2, "10": 1 }, killPoint: 1 }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});


export const usersRelations = relations(users, ({ many }) => ({
  tournaments: many(tournaments),
  creditTransactions: many(creditTransactions),
  paymentTransactions: many(paymentTransactions),
}));

export const creditTransactionsRelations = relations(creditTransactions, ({ one }) => ({
  user: one(users, {
    fields: [creditTransactions.userId],
    references: [users.id],
  }),
}));

export const paymentTransactionsRelations = relations(paymentTransactions, ({ one }) => ({
  user: one(users, {
    fields: [paymentTransactions.userId],
    references: [users.id],
  }),
}));


export const tournamentsRelations = relations(tournaments, ({ one, many }) => ({
  organizer: one(users, {
    fields: [tournaments.organizerId],
    references: [users.id],
  }),
  teams: many(teams),
  matches: many(matches),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  tournament: one(tournaments, {
    fields: [teams.tournamentId],
    references: [tournaments.id],
  }),
  results: many(matchResults),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  tournament: one(tournaments, {
    fields: [matches.tournamentId],
    references: [tournaments.id],
  }),
  results: many(matchResults),
}));

export const matchResultsRelations = relations(matchResults, ({ one }) => ({
  match: one(matches, {
    fields: [matchResults.matchId],
    references: [matches.id],
  }),
  team: one(teams, {
    fields: [matchResults.teamId],
    references: [teams.id],
  }),
}));
