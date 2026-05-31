/**  Format a timestamp (ms) as short local time, e.g. "09:21". */
export const formatTime = (ts: number): string =>
  new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/** Generate a short unique-enough id. For production, prefer crypto.randomUUID(). */
export const makeId = (): string =>
  Math.random().toString(36).slice(2) + Date.now().toString(36);
