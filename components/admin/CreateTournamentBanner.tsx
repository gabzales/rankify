"use client";

import { useState } from "react";
import CreateTournamentForm from "./CreateTournamentForm";

export default function CreateTournamentBanner() {
  const [open, setOpen] = useState(false);

  if (open) {
    return (
      <div className="space-y-3">
        <CreateTournamentForm />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          Batal
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-[var(--accent)] px-5 py-4 text-left transition-transform hover:scale-[1.01]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"
      />
      <div className="relative flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-lg font-bold text-[var(--accent-foreground)]">
          +
        </span>
        <div>
          <p className="font-semibold text-[var(--accent-foreground)]">Buat Turnamen Baru</p>
          <p className="text-xs text-[var(--accent-foreground)]/80">Mulai dalam 30 detik.</p>
        </div>
      </div>
      <span className="relative text-xs font-bold uppercase tracking-wider text-[var(--accent-foreground)]">
        Mulai →
      </span>
    </button>
  );
}
