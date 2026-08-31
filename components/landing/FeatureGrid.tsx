const FEATURES = [
  { title: "Hitung Point Otomatis", desc: "Placement dan kill langsung dikonversi jadi total poin sesuai rule turnamen kamu." },
  { title: "Tentukan Most Kill Otomatis", desc: "Ranking most kill terhitung otomatis dari setiap match yang di-upload." },
  { title: "Buat Sertifikat Otomatis", desc: "Sertifikat juara dan penghargaan lain digenerate otomatis dari hasil klasemen." },
  { title: "Support Champions Rush", desc: "Format multi-stage / champions rush langsung didukung tanpa setup tambahan." },
  { title: "Klasemen Instan", desc: "Update leaderboard real-time setiap ada match baru yang di-commit." },
  { title: "Kelola Turnamen Lebih Mudah", desc: "Satu dashboard untuk semua tim, match, dan hasil turnamen kamu." },
];

export default function FeatureGrid() {
  return (
    <section id="fitur" className="mx-auto max-w-6xl px-4 py-20">
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
        Fitur Lengkap
      </p>
      <h2 className="mb-10 text-3xl font-bold tracking-tight">
        Semua yang dibutuhkan organizer, sudah jadi.
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3 className="mb-2 font-semibold">{f.title}</h3>
            <p className="text-sm text-[var(--muted)]">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
