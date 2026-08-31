"use client";

import { useState, useTransition } from "react";
import type { PlanRow } from "@/lib/actions/plans";
import { createPlanPurchase, type CreatePaymentState } from "@/lib/actions/payments";
import PaymentCheckoutModal from "./PaymentCheckoutModal";

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID").format(amount);
}

export default function PricingCard({
  plan,
  isCurrentPlan,
  highlighted,
  paymentGatewayActive,
}: {
  plan: PlanRow;
  isCurrentPlan: boolean;
  highlighted?: boolean;
  paymentGatewayActive: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [checkout, setCheckout] = useState<CreatePaymentState | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSelect() {
    setError(null);
    startTransition(async () => {
      const res = await createPlanPurchase(plan.id);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setCheckout(res);
    });
  }

  const canPurchase = !isCurrentPlan && !plan.isCustomPricing && plan.priceMonthly > 0 && paymentGatewayActive;

  return (
    <>
      <div
        className={`rounded-2xl border p-6 backdrop-blur-xl ${
          highlighted ? "border-[var(--accent)] bg-[var(--accent)]/5" : "border-white/10 bg-white/5"
        }`}
      >
        <p className="mb-1 text-xs uppercase tracking-widest text-[var(--muted)]">{plan.name}</p>
        {plan.isCustomPricing ? (
          <p className="mb-4 text-3xl font-bold">Kustom</p>
        ) : (
          <p className="mb-4 text-3xl font-bold">
            {plan.priceMonthly === 0 ? "Gratis" : `Rp ${formatIDR(plan.priceMonthly)}`}
            {plan.priceMonthly > 0 && <span className="text-sm font-normal text-[var(--muted)]"> /bln</span>}
          </p>
        )}

        <ul className="mb-6 space-y-2 text-sm">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span className="mt-0.5 text-green-400">✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          disabled={isCurrentPlan || pending || (!canPurchase && !plan.isCustomPricing && plan.priceMonthly > 0)}
          onClick={canPurchase ? handleSelect : undefined}
          className={`w-full rounded-lg py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
            highlighted
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "border border-white/15 bg-white/5 hover:bg-white/10"
          }`}
        >
          {isCurrentPlan
            ? "Plan Aktif"
            : plan.isCustomPricing
              ? "Hubungi Kami"
              : pending
                ? "Memproses..."
                : `Pilih ${plan.name}`}
        </button>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </div>

      {checkout && "success" in checkout && (
        <PaymentCheckoutModal checkout={checkout} title={plan.name} onClose={() => setCheckout(null)} />
      )}
    </>
  );
}
