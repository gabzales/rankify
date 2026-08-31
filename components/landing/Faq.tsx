"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Bagaimana cara hitung point turnamen FF otomatis di Rankify?",
    a: "Upload screenshot hasil match, Rankify membaca teks di gambar (OCR) langsung di browser kamu, lalu placement dan kill dikonversi jadi total poin sesuai rule yang kamu atur.",
  },
  {
    q: "Apakah OCR-nya butuh koneksi ke server berbayar?",
    a: "Tidak. OCR berjalan sepenuhnya di browser kamu (client-side), jadi tidak butuh API key atau biaya cloud tambahan.",
  },
  {
    q: "Format turnamen apa saja yang didukung?",
    a: "Turnamen komunitas, scrim harian, champions rush multi-stage, sampai turnamen league dengan banyak jadwal match.",
  },
  {
    q: "Apakah Rankify gratis?",
    a: "Ya, Rankify bisa dicoba gratis tanpa kartu kredit untuk membuat turnamen dan mencoba fitur inti.",
  },
  {
    q: "Apa itu format Champions Rush?",
    a: "Format multi-babak di mana poin dari setiap match diakumulasikan untuk menentukan juara akhir turnamen.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-3xl px-4 py-20">
      <div className="mb-10 text-center">
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">FAQ</p>
        <h2 className="text-3xl font-bold tracking-tight">Pertanyaan yang Sering Ditanyakan</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Semua yang perlu kamu tahu tentang hitung point otomatis dan klasemen di Rankify.
        </p>
      </div>

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
        {FAQS.map((f, i) => (
          <div key={f.q}>
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium"
            >
              {f.q}
              <span className="ml-4 text-[var(--muted)]">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && (
              <p className="px-5 pb-4 text-sm text-[var(--muted)]">{f.a}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
