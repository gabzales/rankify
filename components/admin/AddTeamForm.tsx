"use client";

import { useActionState } from "react";
import { addTeam, type ActionState } from "@/lib/actions/tournaments";

const initialState: ActionState = {};

export default function AddTeamForm({ tournamentId }: { tournamentId: string }) {
  const action = addTeam.bind(null, tournamentId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex gap-2">
      <input
        name="name"
        required
        maxLength={80}
        placeholder="Nama team (mis. EVOS DIVINE)"
        className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:border-[var(--accent)] disabled:opacity-50"
      >
        {pending ? "..." : "+ Team"}
      </button>
      {state.error && <p className="text-xs text-red-400">{state.error}</p>}
    </form>
  );
}
