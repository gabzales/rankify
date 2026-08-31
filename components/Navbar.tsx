import Link from "next/link";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/logout";

export default async function Navbar() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--background)]/60 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-[var(--background)]/40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Rankify
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
          >
            Tournaments
          </Link>
          {session?.user ? (
            <>
              <Link
                href="/admin"
                className="rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
              >
                Dashboard
              </Link>
              <Link
                href="/billing"
                className="rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
              >
                Billing
              </Link>
              {(session.user as any).role === "admin" && (
                <Link
                  href="/superadmin"
                  className="rounded-full px-3 py-1.5 text-[var(--accent)] transition-colors hover:bg-white/5"
                >
                  Superadmin
                </Link>
              )}
              <Link
                href="/account"
                className="rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
              >
                Akun
              </Link>
              <form action={logoutAction}>
                <button className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 backdrop-blur-md transition-colors hover:border-[var(--accent)]/60 hover:bg-white/10">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-white/15 bg-[var(--accent)]/90 px-3 py-1.5 font-medium text-[var(--accent-foreground)] backdrop-blur-md transition-colors hover:bg-[var(--accent)]"
              >
                Daftar Organizer
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
