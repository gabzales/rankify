const STEPS = [
  {
    n: "01",
    title: "Upload Screenshot",
    desc: "Ambil screenshot hasil pertandingan Free Fire, upload langsung ke Rankify.",
  },
  {
    n: "02",
    title: "Rankify Menghitung Otomatis",
    desc: "OCR berjalan di browser kamu, placement dan kill langsung dikonversi jadi poin.",
  },
  {
    n: "03",
    title: "Hasil Siap Dibagikan",
    desc: "Klasemen live update, tinggal review sebentar lalu bagikan ke peserta.",
  },
];

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="mx-auto max-w-6xl px-4 py-20">
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
        Cara Kerja
      </p>
      <h2 className="mb-3 text-3xl font-bold tracking-tight">Cuma 3 Langkah.</h2>
      <p className="mb-10 max-w-lg text-[var(--muted)]">
        Tidak ada setup ribet. Tidak perlu coding. Tidak perlu pelatihan khusus untuk admin.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div
            key={s.n}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-sm font-semibold text-[var(--accent)]">
              {s.n}
            </div>
            <h3 className="mb-2 font-semibold">{s.title}</h3>
            <p className="text-sm text-[var(--muted)]">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
