const MANUAL_POINTS = [
  "Hitung point manual di Excel",
  "Sering salah input hasil placement/kill",
  "Buat sertifikat satu-satu di Canva",
  "Relay point susah dipantau peserta",
];

const RANKIFY_POINTS = [
  "Cukup upload screenshot",
  "Point otomatis tanpa salah hitung",
  "Sertifikat langsung jadi otomatis",
  "Klasemen realtime, tinggal share link",
];

export default function ManualVsAuto() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
        Masalah Yang Kamu Rasakan
      </p>
      <h2 className="mb-10 text-3xl font-bold tracking-tight">Masih Hitung Manual?</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] p-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-red-400">
            Cara Lama
          </p>
          <ul className="space-y-3 text-sm text-[var(--muted)]">
            {MANUAL_POINTS.map((p) => (
              <li key={p} className="flex gap-2">
                <span className="text-red-400">✕</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/5 p-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Dengan Rankify
          </p>
          <ul className="space-y-3 text-sm">
            {RANKIFY_POINTS.map((p) => (
              <li key={p} className="flex gap-2">
                <span className="text-[var(--accent)]">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
