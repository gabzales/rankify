/**
 * Masks a secret for display — shows a few leading/trailing characters,
 * dots out the middle. Used so a raw secret (API key, etc.) never has to
 * be sent to the client just to render a masked placeholder: callers
 * should mask server-side and only pass the masked string as a prop.
 */
export function maskSecret(value: string | null | undefined): string {
  if (!value) return "";
  if (value.length <= 8) return "••••••••";
  return `${value.slice(0, 4)}${"•".repeat(Math.max(4, value.length - 8))}${value.slice(-4)}`;
}
