import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-16 text-center sm:pt-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-96 w-full max-w-4xl rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)" }}
      />
      <div className="relative mx-auto max-w-3xl">
        <span className="mb-5 inline-block rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
          HITUNG POIN TURNAMEN FREE FIRE OTOMATIS &amp; KLASEMEN FF
        </span>

        <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Aplikasi Hitung Poin Turnamen Free Fire{" "}
          <span className="text-[var(--accent)]">Otomatis.</span> OCR di Browser Kamu.
        </h1>

        <p className="mx-auto mb-8 max-w-xl text-[var(--muted)]">
          Upload screenshot hasil pertandingan — Rankify langsung menghitung point,
          membuat klasemen, dan mencetak sertifikat secara otomatis. Tanpa API key,
          tanpa biaya cloud.
        </p>

        <div className="mb-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="w-full rounded-full bg-[var(--accent)] px-6 py-3 font-medium text-[var(--accent-foreground)] sm:w-auto"
          >
            Coba Gratis
          </Link>
          <Link
            href="#cara-kerja"
            className="w-full rounded-full border border-[var(--border)] px-6 py-3 font-medium sm:w-auto"
          >
            Lihat Demo
          </Link>
        </div>

        <p className="text-xs text-[var(--muted)]">
          Gratis untuk dicoba · Tidak perlu kartu kredit · Siap pakai dalam 2 menit
        </p>
      </div>

      <div className="mx-auto mt-14 max-w-3xl">
        <DashboardPreview />
      </div>
    </section>
  );
}

function DashboardPreview() {
  const rows = [
    { rank: "01", team: "EVOS DIVINE", kill: 24, point: 42, status: "SELESAI" },
    { rank: "02", team: "SES ALFAINK", kill: 18, point: 36, status: "SELESAI" },
    { rank: "03", team: "AURA IGNIS", kill: 8, point: 14, status: "MEMPROSES" },
    { rank: "04", team: "RRQ KAZU", kill: 11, point: 22, status: "ANTRI" },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-left shadow-2xl">
      <div className="border-b border-[var(--border)] px-4 py-2 text-center text-[10px] uppercase tracking-widest text-[var(--muted)]">
        Rankify · Dashboard
      </div>
      <div className="grid grid-cols-[120px_1fr] gap-0 sm:grid-cols-[160px_1fr]">
        <aside className="hidden border-r border-[var(--border)] p-4 text-xs text-[var(--muted)] sm:block">
          <p className="mb-3 text-[10px] uppercase tracking-widest">Tournament</p>
          <ul className="space-y-2">
            <li className="rounded-md bg-[var(--accent)]/10 px-2 py-1.5 text-[var(--accent)]">● Live Match</li>
            <li>Klasemen</li>
            <li>Most Kill</li>
            <li>Tim</li>
            <li>Sertifikat</li>
          </ul>
        </aside>
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[var(--accent)]">Klasemen Otomatis</p>
              <p className="text-sm font-semibold">Turnamen Komunitas · Match 04</p>
            </div>
            <div className="flex gap-1.5">
              <span className="rounded border border-[var(--border)] px-2 py-0.5 text-[10px]">Sertifikat</span>
              <span className="rounded bg-[var(--accent)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-foreground)]">
                Live
              </span>
            </div>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
                <th className="py-1.5 font-normal">#</th>
                <th className="py-1.5 font-normal">Tim</th>
                <th className="py-1.5 text-right font-normal">Kill</th>
                <th className="py-1.5 text-right font-normal">Poin</th>
                <th className="py-1.5 text-right font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.rank} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-1.5 text-[var(--muted)]">{r.rank}</td>
                  <td className="py-1.5 font-medium">{r.team}</td>
                  <td className="py-1.5 text-right text-[var(--accent)]">{r.kill}</td>
                  <td className="py-1.5 text-right">{r.point}</td>
                  <td
                    className={`py-1.5 text-right ${
                      r.status === "SELESAI" ? "text-green-400" : "text-[var(--muted)]"
                    }`}
                  >
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
