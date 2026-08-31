export const UNLIMITED_CREDITS = -1; // sentinel: user.credits = -1 means unlimited

export function isUnlimitedCredits(credits: number): boolean {
  return credits === UNLIMITED_CREDITS;
}
