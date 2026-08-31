"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/lib/actions/logout";

type NavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
};

const workspaceItems: NavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
        <path d="M3 4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M11 4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M11 10a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-6Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 12a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
];

const accountItems: NavItem[] = [
  {
    href: "/billing",
    label: "Billing",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
        <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.5 8h15" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5.5 11.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/account",
    label: "Pengaturan",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
        <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M10 2.5v2M10 15.5v2M17.5 10h-2M4.5 10h-2M15.1 4.9l-1.4 1.4M6.3 13.7l-1.4 1.4M15.1 15.1l-1.4-1.4M6.3 6.3 4.9 4.9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = pathname === item.href || pathname?.startsWith(item.href + "/");

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-white/10 font-medium text-[var(--foreground)]"
          : "text-[var(--muted)] hover:bg-white/5 hover:text-[var(--foreground)]"
      }`}
    >
      <span className={active ? "text-[var(--accent)]" : ""}>{item.icon}</span>
      {item.label}
    </Link>
  );
}

export default function DashboardSidebar({
  isAdmin,
  username,
  email,
  planLabel,
}: {
  isAdmin: boolean;
  username: string;
  email: string;
  planLabel: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-4 py-5">
        <span className="text-base font-bold tracking-tight">Rankify</span>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-white/5 sm:hidden"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3">
        <div>
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]/70">
            Workspace
          </p>
          <div className="space-y-0.5">
            {workspaceItems.map((item) => (
              <NavLink key={item.href} item={item} onNavigate={() => setMobileOpen(false)} />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]/70">
            Akun
          </p>
          <div className="space-y-0.5">
            {accountItems.map((item) => (
              <NavLink key={item.href} item={item} onNavigate={() => setMobileOpen(false)} />
            ))}
          </div>
        </div>

        {isAdmin && (
          <div>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]/70">
              Admin
            </p>
            <div className="space-y-0.5">
              <NavLink
                item={{
                  href: "/superadmin",
                  label: "Superadmin",
                  icon: (
                    <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
                      <path d="M10 2.5 3.5 5v4.5c0 4 2.7 6.9 6.5 8 3.8-1.1 6.5-4 6.5-8V5L10 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  ),
                }}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-[var(--border)] p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)]">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{username}</p>
            <p className="truncate text-xs text-[var(--muted)]">{planLabel}</p>
          </div>
        </div>
        <form action={logoutAction}>
          <button className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--muted)] transition-colors hover:bg-white/5 hover:text-[var(--foreground)]">
            <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
              <path d="M7.5 17.5H4.5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M13.5 14 17.5 10l-4-4M17 10H7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Keluar
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: persistent sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-white/10 bg-[var(--surface)]/60 backdrop-blur-2xl backdrop-saturate-150 sm:block">
        {sidebarContent}
      </aside>

      {/* Mobile: hamburger trigger, fixed so it overlays the header regardless of DOM position */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu"
        className="fixed left-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[var(--surface)]/70 shadow-lg shadow-black/30 backdrop-blur-xl text-[var(--foreground)] sm:hidden"
      >
        <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
          <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/10 bg-[var(--surface)]/80 shadow-2xl shadow-black/50 backdrop-blur-2xl backdrop-saturate-150">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
