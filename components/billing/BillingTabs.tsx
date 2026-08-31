"use client";

import { useState } from "react";
import type { PlanRow } from "@/lib/actions/plans";
import PricingCard from "./PricingCard";
import TopUpPanel from "./TopUpPanel";

type Tab = "plan" | "topup" | "history";

export type CreditHistoryRow = {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  note: string | null;
  createdAt: Date | null;
};

function formatDate(d: Date | null): string {
  if (!d) return "-";
  return new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

const TYPE_LABELS: Record<string, string> = {
  admin_grant: "Admin Grant",
  signup_bonus: "Bonus Daftar",
  ocr_usage: "Scan OCR",
  purchase: "Top Up / Beli Plan",
};

export default function BillingTabs({
  plans,
  currentPlanId,
  paymentGatewayActive,
  creditHistory,
}: {
  plans: PlanRow[];
  currentPlanId: string;
  paymentGatewayActive: boolean;
  creditHistory: CreditHistoryRow[];
}) {
  const [tab, setTab] = useState<Tab>("plan");

  const tabs: { id: Tab; label: string }[] = [
    { id: "plan", label: "Plan" },
    { id: "topup", label: "Top Up" },
    { id: "history", label: "History" },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.id
                ? "border-[var(--accent)] text-[var(--foreground)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "plan" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              isCurrentPlan={plan.id === currentPlanId}
              highlighted={plan.id === "business"}
              paymentGatewayActive={paymentGatewayActive}
            />
          ))}
        </div>
      )}

      {tab === "topup" && <TopUpPanel paymentGatewayActive={paymentGatewayActive} />}

      {tab === "history" && (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          {creditHistory.length === 0 ? (
            <p className="p-6 text-center text-sm text-[var(--muted)]">Belum ada riwayat transaksi.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Jumlah</th>
                  <th className="px-4 py-3">Saldo Setelah</th>
                  <th className="px-4 py-3">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {creditHistory.map((h) => (
                  <tr key={h.id} className="border-b border-white/5 last:border-0">
                    <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">{formatDate(h.createdAt)}</td>
                    <td className="px-4 py-3">{TYPE_LABELS[h.type] ?? h.type}</td>
                    <td className={`px-4 py-3 font-medium ${h.amount >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {h.amount >= 0 ? "+" : ""}
                      {h.amount}
                    </td>
                    <td className="px-4 py-3">{h.balanceAfter === -1 ? "Unlimited" : h.balanceAfter}</td>
                    <td className="px-4 py-3 text-[var(--muted)]">{h.note ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
