"use client";

import { useActionState } from "react";
import { createFirstAdmin, type SetupState } from "@/lib/auth/setup";

const initialState: SetupState = {};

export default function SetupForm() {
  const [state, formAction, pending] = useActionState(createFirstAdmin, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Username</label>
        <input
          name="username"
          required
          minLength={3}
          maxLength={32}
          className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 backdrop-blur-md"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Email</label>
        <input
          name="email"
          type="email"
          required
          className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 backdrop-blur-md"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Password</label>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 backdrop-blur-md"
        />
      </div>
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-[var(--accent)] py-2.5 font-medium text-[var(--accent-foreground)] disabled:opacity-50"
      >
        {pending ? "Membuat admin..." : "Buat Akun Admin Pertama"}
      </button>
    </form>
  );
}
