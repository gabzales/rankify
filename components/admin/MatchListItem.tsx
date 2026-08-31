"use client";

import { useState } from "react";
import OcrWorkspace from "@/components/OcrWorkspace";
import { deleteMatch } from "@/lib/actions/tournaments";

export default function MatchListItem({
  tournamentId,
  matchId,
  matchName,
  roundNumber,
  hasResult,
  teamOptions,
  userCredits,
}: {
  tournamentId: string;
  matchId: string;
  matchName: string;
  roundNumber: number;
  hasResult: boolean;
  teamOptions: { id: string; name: string }[];
  userCredits: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-[var(--border)]">
      <div className="flex items-center justify-between p-3">
        <div>
          <p className="font-medium">{matchName}</p>
          <p className="text-xs text-[var(--muted)]">
            Round {roundNumber} · {hasResult ? "Hasil tersimpan" : "Belum ada hasil"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm hover:border-[var(--accent)]"
          >
            {open ? "Tutup" : hasResult ? "Edit Hasil" : "Upload Hasil"}
          </button>
          <button
            type="button"
            onClick={() => deleteMatch(tournamentId, matchId)}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:text-red-400"
          >
            Hapus
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-[var(--border)] p-3">
          {teamOptions.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              Tambahkan minimal 1 team dulu sebelum upload hasil match.
            </p>
          ) : (
            <OcrWorkspace matchId={matchId} teamOptions={teamOptions} userCredits={userCredits} />
          )}
        </div>
      )}
    </div>
  );
}
