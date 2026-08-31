"use client";

import { useActionState } from "react";
import { createTournament, type ActionState } from "@/lib/actions/tournaments";

const initialState: ActionState = {};

export default function CreateTournamentForm() {
  const [state, formAction, pending] = useActionState(createTournament, initialState);

  return (
    <form action={formAction} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <h2 className="font-semibold">Buat Tournament Baru</h2>
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Nama Tournament</label>
        <input
          name="title"
          required
          minLength={3}
          maxLength={120}
          className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2"
          placeholder="Turnamen Komunitas Match 05"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Deskripsi (opsional)</label>
        <textarea
          name="description"
          maxLength={500}
          rows={2}
          className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Maks. Team</label>
        <input
          name="maxTeams"
          type="number"
          min={2}
          max={256}
          defaultValue={24}
          className="w-32 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2"
        />
      </div>
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-[var(--accent-foreground)] disabled:opacity-50"
      >
        {pending ? "Membuat..." : "Buat Tournament"}
      </button>
    </form>
  );
}
