import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import DashboardShell from "@/components/DashboardShell";
import ThemePicker from "@/components/ThemePicker";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const [user] = await db
    .select({
      username: users.username,
      email: users.email,
      theme: users.theme,
      role: users.role,
      planId: users.planId,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) redirect("/login");

  return (
    <DashboardShell
      userId={userId}
      title="Pengaturan"
      preloadedUser={{ username: user.username, email: user.email, role: user.role, planId: user.planId }}
    >
      <div className="mx-auto w-full max-w-2xl">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">Akun</p>
        <h1 className="mb-6 text-2xl font-bold sm:text-3xl">
          Atur <span className="text-[var(--accent)]">profil & preferensi</span> kamu.
        </h1>

        <section className="rounded-2xl border border-white/10 bg-[var(--surface)] p-6">
          <h2 className="mb-1 font-semibold">Informasi Akun</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">
            {user.username} · {user.email} · role: {user.role}
          </p>
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-[var(--surface)] p-6">
          <h2 className="mb-1 font-semibold">Tema &amp; Palet Warna</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">
            Pilih warna aksen untuk tampilan dashboard kamu. Tersimpan otomatis dan
            berlaku di semua perangkat kamu login.
          </p>
          <ThemePicker initialTheme={user.theme as any} />
        </section>
      </div>
    </DashboardShell>
  );
}
