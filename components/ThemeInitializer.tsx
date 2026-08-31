"use client";

import { useEffect } from "react";
import { DEFAULT_THEME } from "@/lib/theme/palettes";

/**
 * Applies the persisted theme (DB value via prop, fallback to localStorage
 * cache, fallback to default) as early as possible on the client.
 */
export default function ThemeInitializer({ dbTheme }: { dbTheme?: string | null }) {
  useEffect(() => {
    const cached = localStorage.getItem("rankify-theme");
    const theme = dbTheme || cached || DEFAULT_THEME;
    document.documentElement.setAttribute("data-theme", theme);
  }, [dbTheme]);

  return null;
}
