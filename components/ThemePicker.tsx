"use client";

import { useState, useTransition } from "react";
import { THEMES, DEFAULT_THEME, type ThemeName } from "@/lib/theme/palettes";
import { updateUserTheme } from "@/lib/actions/account";

export default function ThemePicker({
  initialTheme = DEFAULT_THEME,
}: {
  initialTheme?: ThemeName;
}) {
  const [theme, setTheme] = useState<ThemeName>(initialTheme);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSelect(next: ThemeName) {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("rankify-theme", next);
    setSaved(false);

    startTransition(async () => {
      const res = await updateUserTheme(next);
      if (res.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    });
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(THEMES) as ThemeName[]).map((key) => {
          const t = THEMES[key];
          const active = key === theme;
          return (
            <button
              key={key}
              type="button"
              disabled={pending}
              onClick={() => handleSelect(key)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm backdrop-blur-md transition-colors disabled:opacity-50 ${
                active
                  ? "border-[var(--accent)] bg-white/10"
                  : "border-white/15 bg-white/5 hover:border-white/30"
              }`}
            >
              <span
                className="h-3 w-3 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: t.accent }}
              />
              {t.label}
            </button>
          );
        })}
      </div>
      {saved && <p className="mt-2 text-xs text-green-400">Tema tersimpan.</p>}
    </div>
  );
}
