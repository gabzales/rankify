"use client";

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID").format(amount);
}

export default function PaymentCheckoutModal({
  checkout,
  title,
  confirmationNote,
  onClose,
}: {
  checkout: { orderId: string; paymentNumber: string; paymentMethod: string; totalPayment: number; expiredAt: string };
  title: string;
  confirmationNote?: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[var(--surface)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Pembayaran {title}</h3>
          <button onClick={onClose} className="text-[var(--muted)] hover:text-[var(--foreground)]">
            ✕
          </button>
        </div>

        <p className="mb-1 text-xs uppercase tracking-widest text-[var(--muted)]">Total Pembayaran</p>
        <p className="mb-4 text-2xl font-bold">Rp {formatIDR(checkout.totalPayment)}</p>

        {checkout.paymentMethod === "qris" ? (
          <div className="mb-4 rounded-lg border border-white/10 bg-white p-4 text-center">
            <p className="mb-2 break-all font-mono text-[10px] text-black">{checkout.paymentNumber}</p>
            <p className="text-xs text-[var(--muted)]">
              String QRIS di atas — gunakan generator QR code atau scan langsung via aplikasi
              e-wallet yang mendukung paste string QRIS.
            </p>
          </div>
        ) : (
          <div className="mb-4 rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="mb-1 text-xs text-[var(--muted)]">Nomor Virtual Account ({checkout.paymentMethod})</p>
            <p className="font-mono text-lg font-bold">{checkout.paymentNumber}</p>
          </div>
        )}

        <p className="mb-4 text-xs text-[var(--muted)]">
          Order ID: <span className="font-mono">{checkout.orderId}</span>
          <br />
          Kadaluarsa: {new Date(checkout.expiredAt).toLocaleString("id-ID")}
        </p>

        <p className="mb-4 text-xs text-[var(--muted)]">
          {confirmationNote ?? "Plan akan otomatis aktif begitu pembayaran terkonfirmasi."} Kamu bisa menutup
          halaman ini dan cek kembali status di halaman Billing.
        </p>

        <button
          onClick={onClose}
          className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 text-sm font-medium hover:bg-white/10"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
