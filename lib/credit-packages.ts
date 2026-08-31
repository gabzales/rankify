export type CreditPackage = {
  id: string;
  credits: number;
  price: number; // IDR
  label: string;
};

/**
 * Fixed one-off credit packages, separate from monthly plan subscriptions.
 * Priced slightly above the effective per-credit rate of the Pro plan
 * (Rp15.000 / 50 credits ≈ Rp300/credit) since these don't require a
 * recurring commitment — subscribing to Pro/Business stays the cheaper
 * option for regular usage.
 */
export const CREDIT_PACKAGES: CreditPackage[] = [
  { id: "topup_10", credits: 10, price: 5000, label: "10 Credits" },
  { id: "topup_25", credits: 25, price: 10000, label: "25 Credits" },
  { id: "topup_60", credits: 60, price: 20000, label: "60 Credits" },
];

export function getCreditPackage(id: string): CreditPackage | undefined {
  return CREDIT_PACKAGES.find((p) => p.id === id);
}
