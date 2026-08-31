"use client";

import { useTransition, useState } from "react";
import { testPakasirConnection } from "@/lib/actions/payment-gateway";

export default function TestConnectionButton() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ error?: string; success?: string } | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await testPakasirConnection();
            setResult(res);
          })
        }
        className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm hover:border-[var(--accent)]/60 disabled:opacity-50"
      >
        {pending ? "Menguji koneksi..." : "Test Koneksi Pakasir"}
      </button>
      {result?.error && <p className="mt-2 text-sm text-red-400">{result.error}</p>}
      {result?.success && <p className="mt-2 text-sm text-green-400">{result.success}</p>}
    </div>
  );
}
