"use client";

import { useTransition } from "react";
import Link from "next/link";
import {
  adminSetTournamentStatus,
  adminSetTournamentVisibility,
  adminDeleteTournament,
} from "@/lib/actions/admin-tournaments";

export type AdminTournamentRow = {
  id: string;
  title: string;
  status: string;
  isPublic: boolean;
  createdAt: Date | null;
  organizerUsername: string;
  organizerEmail: string;
};

const STATUSES = ["draft", "upcoming", "live", "finished", "archived"] as const;

export default function TournamentsTable({ tournaments }: { tournaments: AdminTournamentRow[] }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-left text-[var(--muted)]">
            <th className="px-3 py-2 font-medium">Tournament</th>
            <th className="px-3 py-2 font-medium">Organizer</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Publik</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {tournaments.map((t) => (
            <tr key={t.id} className="border-b border-[var(--border)] last:border-0">
              <td className="px-3 py-2">
                <Link href={`/tournaments/${t.id}`} className="font-medium hover:text-[var(--accent)]">
                  {t.title}
                </Link>
              </td>
              <td className="px-3 py-2 text-[var(--muted)]">
                {t.organizerUsername}
                <div className="text-xs">{t.organizerEmail}</div>
              </td>
              <td className="px-3 py-2">
                <select
                  defaultValue={t.status}
                  disabled={pending}
                  onChange={(e) =>
                    startTransition(() => {
                      adminSetTournamentStatus(t.id, e.target.value as (typeof STATUSES)[number]);
                    })
                  }
                  className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs disabled:opacity-50"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-3 py-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(() => {
                      adminSetTournamentVisibility(t.id, !t.isPublic);
                    })
                  }
                  className={`rounded border px-2 py-1 text-xs disabled:opacity-50 ${
                    t.isPublic
                      ? "border-green-500/40 text-green-400"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  {t.isPublic ? "Publik" : "Privat"}
                </button>
              </td>
              <td className="px-3 py-2 text-right">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (confirm(`Hapus tournament "${t.title}"? Tidak bisa dibatalkan.`)) {
                      startTransition(() => {
                        adminDeleteTournament(t.id);
                      });
                    }
                  }}
                  className="rounded border border-[var(--border)] px-2 py-1 text-xs text-red-400 hover:border-red-400 disabled:opacity-50"
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
