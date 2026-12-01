import type { LiftSet } from "./types";
export function dateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
export function addDays(key: string, days: number): string {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function mondayOf(key: string): string {
  const day = new Date(`${key}T12:00:00Z`).getUTCDay();
  return addDays(key, -(day + 6) % 7);
}
export function formatDate(
  key: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
): string {
  return new Intl.DateTimeFormat("de-AT", {
    ...options,
    timeZone: "Europe/Vienna",
  }).format(new Date(`${key}T12:00:00Z`));
}
export const number = (n: number) =>
  new Intl.NumberFormat("de-AT", { maximumFractionDigits: 1 }).format(n);
export function pace(km: number, minutes: number): string {
  if (km <= 0 || minutes <= 0) return "–";
  const seconds = Math.round((minutes / km) * 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
export function progressWeight(sets: LiftSet[], target: number): number {
  const max = Math.max(0, ...sets.map((s) => s.kg));
  return sets.length >= 3 && sets.every((s) => s.reps >= target && s.rir >= 1)
    ? max + 2.5
    : max;
}
export function parseSSE(buffer: string): {
  events: { type: string; text?: string; detail?: string }[];
  rest: string;
} {
  const parts = buffer.split(/\r?\n\r?\n/);
  const rest = parts.pop() ?? "";
  const events = parts.flatMap((part) => {
    const payload = part
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    return payload ? [JSON.parse(payload)] : [];
  });
  return { events, rest };
}
export function summarizeWeeks(
  runs: { date: string; distance_km: number }[],
  today: string,
) {
  const monday = mondayOf(today);
  return Array.from({ length: 5 }, (_, i) => {
    const start = addDays(monday, (i - 4) * 7),
      end = addDays(start, 7);
    return {
      start,
      km: runs
        .filter((r) => r.date >= start && r.date < end)
        .reduce((sum, r) => sum + r.distance_km, 0),
    };
  });
}
export const kindLabels = {
  easy: "Locker",
  tempo: "Tempo",
  interval: "Intervalle",
  long: "Lang",
  rest: "Ruhetag",
};
