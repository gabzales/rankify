import Link from "next/link";
import { auth } from "@/lib/auth";

export default async function LandingNav() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--background)]/60 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-[var(--background)]/40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Rankify
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-[var(--muted)] sm:flex">
          <a href="#cara-kerja" className="hover:text-[var(--foreground)]">Cara Kerja</a>
          <a href="#fitur" className="hover:text-[var(--foreground)]">Fitur</a>
          <a href="#cocok-untuk" className="hover:text-[var(--foreground)]">Cocok Untuk</a>
          <a href="#bukti" className="hover:text-[var(--foreground)]">Bukti</a>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {session?.user ? (
            <Link
              href="/admin"
              className="rounded-full bg-[var(--accent)] px-4 py-2 font-medium text-[var(--accent-foreground)]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden text-[var(--muted)] hover:text-[var(--foreground)] sm:inline">
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[var(--accent)] px-4 py-2 font-medium text-[var(--accent-foreground)]"
              >
                Coba Gratis
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
