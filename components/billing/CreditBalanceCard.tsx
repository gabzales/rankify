import { isUnlimitedCredits } from "@/lib/credits-shared";

export default function CreditBalanceCard({
  credits,
  planName,
  monthlyCredits,
}: {
  credits: number;
  planName: string;
  monthlyCredits: number | null;
}) {
  const unlimited = isUnlimitedCredits(credits);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <p className="mb-1 text-xs uppercase tracking-widest text-[var(--muted)]">Plan Aktif</p>
        <p className="text-xl font-bold">{planName}</p>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <p className="mb-1 text-xs uppercase tracking-widest text-[var(--muted)]">AI Credits</p>
        <p className="text-xl font-bold text-[var(--accent)]">
          {unlimited ? "∞" : credits}
          {!unlimited && monthlyCredits != null && (
            <span className="text-sm font-normal text-[var(--muted)]"> / saldo</span>
          )}
        </p>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <p className="mb-1 text-xs uppercase tracking-widest text-[var(--muted)]">Info</p>
        <p className="text-sm text-[var(--muted)]">1 credit = 1 scan OCR per match</p>
      </div>
    </div>
  );
}
