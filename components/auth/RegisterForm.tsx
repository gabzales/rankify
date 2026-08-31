"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import TurnstileWidget from "@/components/TurnstileWidget";
import { registerOrganizer, type RegisterState } from "@/lib/auth/register";

const initialState: RegisterState = {};

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
      <path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
      <path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 3l14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerOrganizer, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.push("/login?registered=1");
    }
  }, [state.success, router]);

  // See LoginForm for why this remount-on-submit is needed: a Turnstile
  // token is single-use, so a failed register attempt (e.g. email already
  // taken) leaves a dead token in the widget unless it's refreshed.
  const [turnstileKey, setTurnstileKey] = useState(0);
  useEffect(() => {
    if (state !== initialState) setTurnstileKey((k) => k + 1);
  }, [state]);

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
      <div className="mb-6 text-center">
        <p className="mb-1 text-2xl font-bold tracking-tight">Rankify</p>
        <p className="text-sm text-[var(--muted)]">Kelola turnamen Free Fire kamu — hitung poin otomatis.</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[var(--surface)] p-6">
        <h1 className="mb-5 text-lg font-semibold">Daftar Organizer</h1>
        <form action={formAction} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Username</label>
            <input
              name="username"
              required
              minLength={3}
              maxLength={32}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Email</label>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Password</label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 pr-10 outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>
          <TurnstileWidget key={turnstileKey} />
          {state.error && <p className="text-sm text-red-400">{state.error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-[var(--accent)] py-2.5 font-medium text-[var(--accent-foreground)] disabled:opacity-50"
          >
            {pending ? "Mendaftarkan..." : "Daftar"}
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-[var(--muted)]">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-[var(--accent)]">
          Login
        </Link>
      </p>
    </main>
  );
}
