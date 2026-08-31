import { auth } from "@/lib/auth";
import { getSiteSettings } from "@/lib/actions/site-settings";

/**
 * Renders the maintenance page in place of children when maintenance mode
 * is on and the current user isn't an admin. Runs inside the root layout
 * (Node.js runtime) rather than middleware (Edge runtime) because this
 * needs Drizzle + Auth.js + bcrypt, none of which are edge-safe.
 *
 * Fails OPEN on any error reading settings/session — a database hiccup or
 * misconfigured env var must never be able to take the entire site down.
 * Maintenance mode is a nice-to-have feature; it should never become a
 * single point of failure for the whole app.
 */
export default async function MaintenanceGate({ children }: { children: React.ReactNode }) {
  try {
    const settings = await getSiteSettings();
    if (!settings.maintenanceMode) {
      return <>{children}</>;
    }

    const session = await auth();
    const role = (session?.user as any)?.role;
    if (role === "admin") {
      return <>{children}</>;
    }

    return (
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="mb-3 text-2xl font-bold">{settings.siteName} sedang dalam perbaikan</h1>
        <p className="max-w-sm text-[var(--muted)]">
          Kami sedang melakukan pemeliharaan. Silakan kembali lagi sebentar lagi.
        </p>
      </main>
    );
  } catch {
    // If settings/session lookup fails for any reason, show the site
    // normally rather than erroring out for every visitor.
    return <>{children}</>;
  }
}
