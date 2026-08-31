"use client";

import { useState, useTransition } from "react";
import { updateTournamentStatus } from "@/lib/actions/tournaments";

const STATUSES = ["draft", "upcoming", "live", "finished", "archived"] as const;
type Status = (typeof STATUSES)[number];

export default function StatusSelector({
  tournamentId,
  currentStatus,
}: {
  tournamentId: string;
  currentStatus: string;
}) {
  const [value, setValue] = useState<Status>(currentStatus as Status);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div>
      <select
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as Status;
          const previous = value;
          setValue(next); // optimistic
          setError(null);
          startTransition(async () => {
            const res = await updateTournamentStatus(tournamentId, next);
            if (res.error) {
              setValue(previous); // revert — DB write didn't actually happen
              setError(res.error);
            }
          });
        }}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm disabled:opacity-50"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
