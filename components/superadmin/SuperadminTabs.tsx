"use client";

import { useState } from "react";
import UsersTable, { type AdminUserRow } from "./UsersTable";
import TournamentsTable, { type AdminTournamentRow } from "./TournamentsTable";
import SettingsForm, { type SiteSettingsData } from "./SettingsForm";
import CreditsPanel, { type CreditUserRow } from "./CreditsPanel";
import PaymentGatewayPanel from "./PaymentGatewayPanel";
import PaymentLogTable, { type PaymentLogRow } from "./PaymentLogTable";
import type { PaymentGatewaySettingsRow } from "@/lib/actions/payment-gateway";

type Tab = "users" | "tournaments" | "credits" | "payment" | "settings";

const ICONS: Record<Tab, React.ReactNode> = {
  users: (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 17c0-3 2.5-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  tournaments: (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="M6 4h8v4a4 4 0 0 1-8 0V4Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 12v3M7.5 17h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  credits: (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 6.5v7M7.5 8.5a2 2 0 0 1 2-2h1a2 2 0 0 1 0 4h-1a2 2 0 0 0 0 4h1a2 2 0 0 0 2-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  ),
  payment: (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.5 8h15" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 2.5v2M10 15.5v2M17.5 10h-2M4.5 10h-2M15.1 4.9l-1.4 1.4M6.3 13.7l-1.4 1.4M15.1 15.1l-1.4-1.4M6.3 6.3 4.9 4.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

export default function SuperadminTabs({
  currentAdminId,
  users,
  tournaments,
  settings,
  creditUsers,
  pgSettings,
  paymentLogs,
}: {
  currentAdminId: string;
  users: AdminUserRow[];
  tournaments: AdminTournamentRow[];
  settings: SiteSettingsData;
  creditUsers: CreditUserRow[];
  pgSettings: PaymentGatewaySettingsRow;
  paymentLogs: PaymentLogRow[];
}) {
  const [tab, setTab] = useState<Tab>("users");

  const tabs: { id: Tab; label: string }[] = [
    { id: "users", label: `Users (${users.length})` },
    { id: "tournaments", label: `Tournaments (${tournaments.length})` },
    { id: "credits", label: "Credits" },
    { id: "payment", label: "Payment Gateway" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.id
                ? "border-[var(--accent)] text-[var(--foreground)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            <span className={tab === t.id ? "text-[var(--accent)]" : ""}>{ICONS[t.id]}</span>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "users" && <UsersTable currentAdminId={currentAdminId} users={users} />}
      {tab === "tournaments" && <TournamentsTable tournaments={tournaments} />}
      {tab === "credits" && <CreditsPanel users={creditUsers} />}
      {tab === "payment" && (
        <div className="space-y-8">
          <PaymentGatewayPanel settings={pgSettings} />
          <div>
            <h3 className="mb-3 font-semibold">Log Transaksi</h3>
            <PaymentLogTable transactions={paymentLogs} />
          </div>
        </div>
      )}
      {tab === "settings" && <SettingsForm settings={settings} />}
    </div>
  );
}
