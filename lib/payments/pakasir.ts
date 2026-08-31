const PAKASIR_BASE_URL = "https://app.pakasir.com";

export type PakasirCredentials = {
  projectSlug: string;
  apiKey: string;
};

export type PakasirPaymentMethod =
  | "qris"
  | "cimb_niaga_va"
  | "bni_va"
  | "sampoerna_va"
  | "bnc_va"
  | "maybank_va"
  | "permata_va"
  | "atm_bersama_va"
  | "artha_graha_va"
  | "bri_va";

export type PakasirCreateTransactionResult =
  | {
      ok: true;
      payment: {
        project: string;
        order_id: string;
        amount: number;
        fee: number;
        total_payment: number;
        payment_method: string;
        payment_number: string;
        expired_at: string;
      };
    }
  | { ok: false; error: string };

export type PakasirTransactionDetailResult =
  | {
      ok: true;
      transaction: {
        amount: number;
        order_id: string;
        project: string;
        status: "pending" | "completed" | "failed" | "cancelled" | "expired";
        payment_method: string;
        completed_at: string | null;
      };
    }
  | { ok: false; error: string };

/**
 * Thin wrapper around the Pakasir REST API. Credentials are passed per-call
 * (not read from env) because they live in the payment_gateway_settings
 * table and are managed from /superadmin — this lets an admin rotate the
 * API key from the dashboard without a redeploy.
 */

export async function pakasirCreateTransaction(
  creds: PakasirCredentials,
  params: { orderId: string; amount: number; method?: PakasirPaymentMethod }
): Promise<PakasirCreateTransactionResult> {
  const method = params.method ?? "qris";
  try {
    const res = await fetch(`${PAKASIR_BASE_URL}/api/transactioncreate/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        project: creds.projectSlug,
        order_id: params.orderId,
        amount: params.amount,
        api_key: creds.apiKey,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.payment) {
      return { ok: false, error: data?.error || `Pakasir API error (HTTP ${res.status})` };
    }
    return { ok: true, payment: data.payment };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error contacting Pakasir." };
  }
}

export async function pakasirGetTransactionDetail(
  creds: PakasirCredentials,
  params: { orderId: string; amount: number }
): Promise<PakasirTransactionDetailResult> {
  try {
    const url = new URL(`${PAKASIR_BASE_URL}/api/transactiondetail`);
    url.searchParams.set("project", creds.projectSlug);
    url.searchParams.set("amount", String(params.amount));
    url.searchParams.set("order_id", params.orderId);
    url.searchParams.set("api_key", creds.apiKey);

    const res = await fetch(url.toString());
    const data = await res.json();
    if (!res.ok || !data.transaction) {
      return { ok: false, error: data?.error || `Pakasir API error (HTTP ${res.status})` };
    }
    return { ok: true, transaction: data.transaction };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error contacting Pakasir." };
  }
}

export async function pakasirCancelTransaction(
  creds: PakasirCredentials,
  params: { orderId: string; amount: number }
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${PAKASIR_BASE_URL}/api/transactioncancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        project: creds.projectSlug,
        order_id: params.orderId,
        amount: params.amount,
        api_key: creds.apiKey,
      }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.error || `HTTP ${res.status}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error contacting Pakasir." };
  }
}

/**
 * Builds the hosted checkout URL as a zero-API-call fallback (per Pakasir's
 * "Integrasi Via URL" method). Useful for a simple redirect flow, or as a
 * connectivity-free way to sanity check a project slug in the admin panel.
 */
export function pakasirPaymentUrl(
  creds: Pick<PakasirCredentials, "projectSlug">,
  params: { amount: number; orderId: string; redirect?: string; qrisOnly?: boolean }
): string {
  const url = new URL(`${PAKASIR_BASE_URL}/pay/${creds.projectSlug}/${params.amount}`);
  url.searchParams.set("order_id", params.orderId);
  if (params.redirect) url.searchParams.set("redirect", params.redirect);
  if (params.qrisOnly) url.searchParams.set("qris_only", "1");
  return url.toString();
}
