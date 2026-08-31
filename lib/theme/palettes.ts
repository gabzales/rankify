export type ThemeName = "mono" | "lime" | "cyan" | "purple" | "red" | "blue" | "orange";

export const THEMES: Record<ThemeName, { label: string; accent: string }> = {
  mono: { label: "Mono", accent: "#FFFFFF" },
  lime: { label: "Lime", accent: "#C7FF2F" },
  cyan: { label: "Cyan", accent: "#22D3EE" },
  purple: { label: "Purple", accent: "#A855F7" },
  red: { label: "Red", accent: "#EF4444" },
  blue: { label: "Blue", accent: "#3B82F6" },
  orange: { label: "Orange", accent: "#F97316" },
};

export const DEFAULT_THEME: ThemeName = "blue";
