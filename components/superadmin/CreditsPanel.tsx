"use client";

import { useState, useTransition } from "react";
import { adminAdjustCredits } from "@/lib/actions/credits";
import { isUnlimitedCredits } from "@/lib/credits-shared";

export type CreditUserRow = {
  id: string;
  username: string;
  email: string;
  credits: number;
  planId: string;
};

export default function CreditsPanel({ users }: { users: CreditUserRow[] }) {
  const [pending, startTransition] = useTransition();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  function handleAdjust(userId: string, amount: number | "unlimited") {
    startTransition(async () => {
      const res = await adminAdjustCredits(userId, amount);
      setFeedback((prev) => ({
        ...prev,
        [userId]: res.error ? res.error : "Berhasil diperbarui.",
      }));
      setTimeout(() => setFeedback((prev) => ({ ...prev, [userId]: "" })), 3000);
    });
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-white/10">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-white/5 text-left text-[var(--muted)]">
            <th className="px-3 py-2 font-medium">User</th>
            <th className="px-3 py-2 font-medium">Plan</th>
            <th className="px-3 py-2 font-medium">Credits</th>
            <th className="px-3 py-2 font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const unlimited = isUnlimitedCredits(u.credits);
            return (
              <tr key={u.id} className="border-b border-white/10 last:border-0">
                <td className="px-3 py-2">
                  <p className="font-medium">{u.username}</p>
                  <p className="text-xs text-[var(--muted)]">{u.email}</p>
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">{u.planId}</td>
                <td className="px-3 py-2 font-mono">
                  {unlimited ? <span className="text-[var(--accent)]">∞ unlimited</span> : u.credits}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      placeholder="jumlah"
                      value={amounts[u.id] ?? ""}
                      onChange={(e) => setAmounts((prev) => ({ ...prev, [u.id]: e.target.value }))}
                      className="w-20 rounded border border-white/15 bg-white/5 px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        const val = Number(amounts[u.id] ?? 0);
                        if (!val) return;
                        handleAdjust(u.id, val);
                      }}
                      className="rounded border border-white/15 bg-white/5 px-2 py-1 text-xs hover:border-[var(--accent)]/60 disabled:opacity-50"
                    >
                      + Tambah
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        const val = Number(amounts[u.id] ?? 0);
                        if (!val) return;
                        handleAdjust(u.id, -val);
                      }}
                      className="rounded border border-white/15 bg-white/5 px-2 py-1 text-xs hover:border-red-400/60 disabled:opacity-50"
                    >
                      - Kurangi
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleAdjust(u.id, "unlimited")}
                      className="rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-2 py-1 text-xs text-[var(--accent)] disabled:opacity-50"
                    >
                      Set Unlimited
                    </button>
                  </div>
                  {feedback[u.id] && <p className="mt-1 text-xs text-[var(--muted)]">{feedback[u.id]}</p>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
