import { setupIsAvailable } from "@/lib/auth/setup";
import SetupForm from "@/components/auth/SetupForm";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  let available: boolean;
  try {
    available = await setupIsAvailable();
  } catch (err) {
    console.error("setupIsAvailable() failed:", err);
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <h1 className="mb-3 text-xl font-bold">Tidak Bisa Terhubung ke Database</h1>
        <p className="text-sm text-[var(--muted)]">
          Halaman setup tidak bisa memeriksa status admin karena database tidak
          bisa diakses. Cek <code className="rounded bg-white/10 px-1">DATABASE_URL</code> di
          Environment Variables Vercel, dan pastikan schema sudah di-push
          (<code className="rounded bg-white/10 px-1">npx drizzle-kit push</code>).
        </p>
      </main>
    );
  }

  if (!available) {
    return (
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <h1 className="mb-3 text-xl font-bold">Setup Sudah Selesai</h1>
        <p className="text-sm text-[var(--muted)]">
          Sudah ada admin terdaftar. Halaman ini terkunci permanen demi keamanan.
          Gunakan halaman <a href="/login" className="text-[var(--accent)]">Login</a> atau
          minta admin yang ada untuk menambahkan admin baru lewat Superadmin.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold">Setup Awal</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        Buat akun admin pertama untuk Rankify. Halaman ini hanya bisa dipakai sekali
        dan otomatis terkunci setelah admin pertama dibuat.
      </p>
      <SetupForm />
    </main>
  );
}
