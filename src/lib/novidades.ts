// Records created within this window are highlighted as "new"; badges expire automatically.
export const NEW_WINDOW_DAYS = 30;

export function isRecent(createdAt: string | null | undefined, now: Date = new Date()): boolean {
  if (!createdAt) return false;
  const t = new Date(createdAt).getTime();
  if (Number.isNaN(t)) return false;
  const age = now.getTime() - t;
  return age >= 0 && age <= NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

/** Category names in imported rows may carry stray whitespace/newlines. */
export const cleanCategory = (c: string | null | undefined) => (c ?? "").trim();
