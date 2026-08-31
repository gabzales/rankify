"use client";

import { useActionState, useState } from "react";
import { updatePaymentGatewaySettings, type ActionState, type PaymentGatewaySettingsRow } from "@/lib/actions/payment-gateway";
import TestConnectionButton from "./TestConnectionButton";

const initialState: ActionState = {};

export default function PaymentGatewayPanel({ settings }: { settings: PaymentGatewaySettingsRow }) {
  const [state, formAction, pending] = useActionState(updatePaymentGatewaySettings, initialState);
  const [gateway, setGateway] = useState(settings.activeGateway);

  return (
    <div className="max-w-lg space-y-5 rounded-lg border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-xs text-yellow-300">
        Kredensial disimpan di database, bukan di environment variable — bisa diganti
        kapan saja dari sini tanpa perlu redeploy. Aktifkan &quot;Live&quot; hanya setelah
        Test Koneksi berhasil.
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-[var(--muted)]">Gateway Aktif</label>
          <select
            name="activeGateway"
            value={gateway}
            onChange={(e) => setGateway(e.target.value as typeof gateway)}
            className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2"
          >
            <option value="none">Belum ada / Nonaktif</option>
            <option value="pakasir">Pakasir</option>
            <option value="midtrans">Midtrans (belum diintegrasikan)</option>
            <option value="xendit">Xendit (belum diintegrasikan)</option>
            <option value="manual_transfer">Transfer Manual</option>
          </select>
        </div>

        {gateway === "pakasir" && (
          <div className="space-y-3 rounded-lg border border-white/10 p-3">
            <div>
              <label className="mb-1 block text-sm text-[var(--muted)]">Project Slug</label>
              <input
                name="pakasirProjectSlug"
                defaultValue={settings.pakasirProjectSlug ?? ""}
                placeholder="mis. rankify-prod"
                className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[var(--muted)]">API Key</label>
              <input
                name="pakasirApiKey"
                type="password"
                placeholder={settings.pakasirApiKey ? settings.pakasirApiKey : "Masukkan API Key"}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2"
              />
              <p className="mt-1 text-xs text-[var(--muted)]">
                Kosongkan field ini kalau tidak ingin mengubah API Key yang sudah tersimpan.
              </p>
            </div>
            <TestConnectionButton />
          </div>
        )}

        {gateway === "manual_transfer" && (
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Instruksi Transfer Manual</label>
            <textarea
              name="manualTransferInstructions"
              defaultValue={settings.manualTransferInstructions ?? ""}
              rows={3}
              maxLength={2000}
              placeholder="Contoh: Transfer ke BCA 1234567890 a.n. Rankify, lalu kirim bukti ke WhatsApp admin."
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2"
            />
          </div>
        )}

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isLive" defaultChecked={settings.isLive} className="h-4 w-4" />
          Aktifkan untuk pembayaran sungguhan (organizer bisa checkout beneran)
        </label>

        {state.error && <p className="text-sm text-red-400">{state.error}</p>}
        {state.success && <p className="text-sm text-green-400">Pengaturan tersimpan.</p>}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-[var(--accent-foreground)] disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Simpan Pengaturan PG"}
        </button>
      </form>
    </div>
  );
}
