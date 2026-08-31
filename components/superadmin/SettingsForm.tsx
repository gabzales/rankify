"use client";

import { useActionState } from "react";
import { updateSiteSettings, type ActionState } from "@/lib/actions/site-settings";

export type SiteSettingsData = {
  siteName: string;
  siteTagline: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
};

const initialState: ActionState = {};

export default function SettingsForm({ settings }: { settings: SiteSettingsData }) {
  const [state, formAction, pending] = useActionState(updateSiteSettings, initialState);

  return (
    <form action={formAction} className="max-w-lg space-y-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Nama Situs</label>
        <input
          name="siteName"
          defaultValue={settings.siteName}
          required
          maxLength={60}
          className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-[var(--muted)]">Tagline</label>
        <input
          name="siteTagline"
          defaultValue={settings.siteTagline}
          maxLength={200}
          className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="registrationEnabled"
          defaultChecked={settings.registrationEnabled}
          className="h-4 w-4"
        />
        Izinkan pendaftaran akun organizer baru
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="maintenanceMode"
          defaultChecked={settings.maintenanceMode}
          className="h-4 w-4"
        />
        Mode maintenance (hanya admin yang bisa akses situs)
      </label>

      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state.success && <p className="text-sm text-green-400">Pengaturan tersimpan.</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-[var(--accent-foreground)] disabled:opacity-50"
      >
        {pending ? "Menyimpan..." : "Simpan Pengaturan"}
      </button>
    </form>
  );
}
