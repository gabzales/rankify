const POINTS = [
  { title: "Tanpa Biaya API", desc: "OCR jalan di browser, bukan cloud berbayar." },
  { title: "Tanpa Setup Rumit", desc: "Bikin akun, buat turnamen, langsung pakai." },
  { title: "Data Milikmu", desc: "Screenshot diproses lokal, tidak dikirim ke server pihak ketiga." },
];

export default function ProofSection() {
  return (
    <section id="bukti" className="mx-auto max-w-6xl px-4 py-20">
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
        Kenapa Rankify
      </p>
      <h2 className="mb-10 text-3xl font-bold tracking-tight">
        Dibangun untuk organizer yang capek hitung manual.
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {POINTS.map((p) => (
          <div key={p.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3 className="mb-2 font-semibold text-[var(--accent)]">{p.title}</h3>
            <p className="text-sm text-[var(--muted)]">{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
