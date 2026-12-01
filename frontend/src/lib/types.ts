export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const weekdays: Weekday[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
];
export const dayNames = [
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
  "Sonntag",
];
export type Profile = {
  id: number;
  name: string;
  goal: string | null;
  weekly_km: number | null;
  days_per_week: number | null;
  blocked_weekdays: Weekday[];
};
export type SessionInput = {
  client_id: string;
  date: string;
  distance_km: number;
  duration_min: number;
  rpe: number;
  pain_locations: string[];
};
export type Run = SessionInput & { id: number };
export type PlannedDay = {
  date: string;
  kind: "easy" | "tempo" | "interval" | "long" | "rest";
  km: number;
  completed: boolean;
};
export type Plan = {
  id: number;
  week_start: string;
  days: PlannedDay[];
  reasons: string[];
  mode: "hybrid" | "fallback" | "demo";
  previous_id: number | null;
  can_undo: boolean;
  source_ids?: number[];
  changes?: { date: string; before: PlannedDay; after: PlannedDay }[];
};
export type Message = { role: "user" | "assistant"; content: string };
export type LiftSet = { kg: number; reps: number; rir: number };
export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: number;
  kg: number;
  why: string;
};
export type StrengthSession = {
  id: string;
  date: string;
  exercises: { name: string; target: number; sets: LiftSet[] }[];
};
export type Snapshot = { profile: Profile; runs: Run[]; plan: Plan | null };
