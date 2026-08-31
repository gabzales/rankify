import type { Metadata } from "next";
import "./globals.css";
import { auth } from "@/lib/auth";
import ThemeInitializer from "@/components/ThemeInitializer";
import MaintenanceGate from "@/components/MaintenanceGate";

export const metadata: Metadata = {
  title: "Rankify — Free Fire Tournament Scoring",
  description:
    "Platform scoring turnamen Free Fire dengan OCR otomatis dan leaderboard realtime.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // A failure here (bad DATABASE_URL, DB unreachable, etc.) must never
  // crash the entire site — fall back to the logged-out view instead.
  let dbTheme: string | null = null;
  try {
    const session = await auth();
    dbTheme = (session?.user as any)?.theme ?? null;
  } catch {
    dbTheme = null;
  }

  return (
    <html lang="id" data-theme={dbTheme ?? "blue"} className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] font-sans">
        <ThemeInitializer dbTheme={dbTheme} />
        <MaintenanceGate>{children}</MaintenanceGate>
      </body>
    </html>
  );
}
