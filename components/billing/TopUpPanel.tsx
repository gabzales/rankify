"use client";

import { useState, useTransition } from "react";
import { CREDIT_PACKAGES } from "@/lib/credit-packages";
import { createCreditTopUp, type CreatePaymentState } from "@/lib/actions/payments";
import PaymentCheckoutModal from "./PaymentCheckoutModal";

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID").format(amount);
}

export default function TopUpPanel({ paymentGatewayActive }: { paymentGatewayActive: boolean }) {
  const [pending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<CreatePaymentState | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleBuy(packageId: string) {
    setError(null);
    setSelectedId(packageId);
    startTransition(async () => {
      const res = await createCreditTopUp(packageId);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setCheckout(res);
    });
  }

  const selectedPackage = CREDIT_PACKAGES.find((p) => p.id === selectedId);

  return (
    <div>
      <p className="mb-4 text-sm text-[var(--muted)]">
        Butuh credit lebih tapi belum mau langganan bulanan? Beli sekali pakai — credit langsung
        masuk ke saldo kamu dan tidak hangus.
      </p>

      {!paymentGatewayActive && (
        <div className="mb-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300">
          Pembayaran online belum aktif. Top up saat ini hanya bisa diproses manual oleh admin —
          hubungi Customer Service.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {CREDIT_PACKAGES.map((pkg) => (
          <div key={pkg.id} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <p className="mb-1 text-xs uppercase tracking-widest text-[var(--muted)]">{pkg.label}</p>
            <p className="mb-1 text-3xl font-bold">{pkg.credits}</p>
            <p className="mb-4 text-xs text-[var(--muted)]">credit OCR</p>
            <p className="mb-4 text-lg font-semibold">Rp {formatIDR(pkg.price)}</p>
            <button
              type="button"
              disabled={!paymentGatewayActive || pending}
              onClick={() => handleBuy(pkg.id)}
              className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 disabled:opacity-50"
            >
              {pending && selectedId === pkg.id ? "Memproses..." : "Beli"}
            </button>
          </div>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {checkout && "success" in checkout && selectedPackage && (
        <PaymentCheckoutModal
          checkout={checkout}
          title={`Top Up ${selectedPackage.credits} Credits`}
          confirmationNote="Credit akan otomatis masuk ke saldo kamu begitu pembayaran terkonfirmasi."
          onClose={() => setCheckout(null)}
        />
      )}
    </div>
  );
}
