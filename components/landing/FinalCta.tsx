import Link from "next/link";

export default function FinalCta() {
  return (
    <section className="border-t border-[var(--border)] py-20 text-center">
      <div className="mx-auto max-w-xl px-4">
        <h2 className="mb-4 text-3xl font-bold tracking-tight">
          Berhenti Mengelola Turnamen Dengan Excel.
        </h2>
        <p className="mb-8 text-[var(--muted)]">
          Buat turnamen pertamamu di Rankify, gratis, dalam waktu kurang dari 2 menit.
        </p>
        <Link
          href="/register"
          className="inline-block rounded-full bg-[var(--accent)] px-8 py-3 font-medium text-[var(--accent-foreground)]"
        >
          Coba Rankify Gratis
        </Link>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-[var(--muted)] sm:flex-row">
        <p>© {new Date().getFullYear()} Rankify. All rights reserved.</p>
        <div className="flex gap-4">
          <Link href="/login">Masuk</Link>
          <Link href="/register">Daftar</Link>
        </div>
      </div>
    </footer>
  );
}
