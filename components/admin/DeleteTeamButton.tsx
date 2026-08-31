"use client";

import { useState, useTransition } from "react";
import { deleteTeam } from "@/lib/actions/tournaments";

export default function DeleteTeamButton({
  tournamentId,
  teamId,
  teamName,
}: {
  tournamentId: string;
  teamId: string;
  teamName: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    if (!window.confirm(`Hapus team "${teamName}"? Hasil match yang sudah tercatat untuk team ini akan ikut terhapus.`)) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await deleteTeam(tournamentId, teamId);
      if (res.error) setError(res.error);
    });
  }

  return (
    <span className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="text-[var(--muted)] hover:text-red-400 disabled:opacity-50"
        aria-label={`Hapus team ${teamName}`}
      >
        {pending ? "…" : "✕"}
      </button>
      {error && (
        <span className="absolute right-0 top-full z-10 mt-1 w-40 rounded-lg border border-red-500/40 bg-[var(--surface)] p-2 text-xs text-red-400 shadow-lg">
          {error}
        </span>
      )}
    </span>
  );
}
