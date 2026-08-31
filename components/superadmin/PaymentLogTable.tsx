function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID").format(amount);
}

function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

const STATUS_COLOR: Record<string, string> = {
  completed: "text-green-400 border-green-500/40",
  pending: "text-yellow-400 border-yellow-500/40",
  failed: "text-red-400 border-red-500/40",
  cancelled: "text-[var(--muted)] border-white/15",
  expired: "text-[var(--muted)] border-white/15",
};

export type PaymentLogRow = {
  id: string;
  userId: string;
  gateway: string;
  orderId: string;
  amount: number;
  planId: string | null;
  status: string;
  paymentMethod: string | null;
  completedAt: Date | null;
  createdAt: Date | null;
};

export default function PaymentLogTable({ transactions }: { transactions: PaymentLogRow[] }) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-white/10 bg-white/5 p-8 text-center text-sm text-[var(--muted)]">
        Belum ada transaksi pembayaran.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-white/10">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-white/5 text-left text-[var(--muted)]">
            <th className="px-3 py-2 font-medium">Order ID</th>
            <th className="px-3 py-2 font-medium">Gateway</th>
            <th className="px-3 py-2 font-medium">Plan</th>
            <th className="px-3 py-2 text-right font-medium">Jumlah</th>
            <th className="px-3 py-2 font-medium">Metode</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Dibuat</th>
            <th className="px-3 py-2 font-medium">Selesai</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className="border-b border-white/10 last:border-0">
              <td className="px-3 py-2 font-mono text-xs">{t.orderId}</td>
              <td className="px-3 py-2 text-[var(--muted)]">{t.gateway}</td>
              <td className="px-3 py-2">{t.planId ?? "—"}</td>
              <td className="px-3 py-2 text-right">Rp {formatIDR(t.amount)}</td>
              <td className="px-3 py-2 text-[var(--muted)]">{t.paymentMethod ?? "—"}</td>
              <td className="px-3 py-2">
                <span className={`rounded-full border px-2 py-0.5 text-xs ${STATUS_COLOR[t.status] ?? ""}`}>
                  {t.status}
                </span>
              </td>
              <td className="px-3 py-2 text-xs text-[var(--muted)]">{formatDate(t.createdAt)}</td>
              <td className="px-3 py-2 text-xs text-[var(--muted)]">{formatDate(t.completedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
