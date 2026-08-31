export default function TrustStrip() {
  return (
    <section className="border-y border-[var(--border)] py-10">
      <div className="mx-auto max-w-6xl px-4 text-center">
        <p className="mb-6 text-xs uppercase tracking-widest text-[var(--muted)]">
          Organizer yang telah bergabung dan terverifikasi
        </p>
        <div className="flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] text-xs font-semibold text-[var(--muted)]">
            RP
          </div>
          <span className="text-sm text-[var(--muted)]">Rankify Partner</span>
        </div>
      </div>
    </section>
  );
}
