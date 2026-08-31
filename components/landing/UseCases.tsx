const USE_CASES = [
  { title: "Turnamen Komunitas", desc: "Tim main dengan komunitas kecil, gild, atau clan Free Fire kamu." },
  { title: "Scrim Harian", desc: "Scrim rutin harian yang butuh klasemen cepat tanpa ribet." },
  { title: "Champions Rush", desc: "Format multi-stage dengan akumulasi poin antar babak." },
  { title: "Turnamen League", desc: "Kompetisi jangka panjang dengan banyak jadwal match." },
  { title: "Event Organizer", desc: "EO yang mengelola turnamen berbayar untuk banyak klien." },
];

export default function UseCases() {
  return (
    <section id="cocok-untuk" className="border-y border-[var(--border)] bg-[var(--surface)]/40 py-20">
      <div className="mx-auto max-w-6xl px-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
          Cocok Untuk
        </p>
        <h2 className="mb-10 text-3xl font-bold tracking-tight">
          Dipakai untuk semua jenis turnamen &amp; klasemen Free Fire.
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USE_CASES.map((u) => (
            <div key={u.title} className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-6">
              <h3 className="mb-2 font-semibold">{u.title}</h3>
              <p className="text-sm text-[var(--muted)]">{u.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
