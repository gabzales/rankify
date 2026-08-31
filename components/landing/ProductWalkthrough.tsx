export default function ProductWalkthrough() {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)]/40 py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto mb-10 max-w-xl text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
            Lihat Prosesnya
          </p>
          <h2 className="text-3xl font-bold tracking-tight">
            Pelajari Rankify Dalam Beberapa Menit.
          </h2>
        </div>

        <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <span className="text-sm font-semibold">Match 3</span>
            <button className="rounded bg-red-500/10 px-2 py-1 text-xs text-red-400">Hapus</button>
          </div>
          <div className="space-y-3 p-4">
            <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--muted)]">
              <p className="mb-1 font-medium text-[var(--foreground)]">OCR Scanner</p>
              <p>Drop atau upload screenshot hasil match di sini</p>
            </div>
            <button className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-sm font-medium text-[var(--accent-foreground)]">
              Load Match 3 (otomatis)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
