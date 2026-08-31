"use client";

import { useActionState } from "react";
import { addMatch, type ActionState } from "@/lib/actions/tournaments";

const initialState: ActionState = {};

export default function AddMatchForm({ tournamentId }: { tournamentId: string }) {
  const action = addMatch.bind(null, tournamentId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex gap-2">
      <input
        name="matchName"
        required
        maxLength={80}
        placeholder="Nama match (mis. Match 05)"
        className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
      />
      <input
        name="roundNumber"
        type="number"
        min={1}
        defaultValue={1}
        className="w-20 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:border-[var(--accent)] disabled:opacity-50"
      >
        {pending ? "..." : "+ Match"}
      </button>
      {state.error && <p className="text-xs text-red-400">{state.error}</p>}
    </form>
  );
}
