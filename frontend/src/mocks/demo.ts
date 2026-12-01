import type { Exercise, Plan, Snapshot } from "../lib/types";
import { addDays, dateKey, mondayOf } from "../lib/training";
export const exercises: Exercise[] = [
  {
    id: "hip",
    name: "Hip Thrust",
    sets: 3,
    reps: 10,
    kg: 60,
    why: "Gesäß und Hüftstreckung ergänzen dein Lauftraining.",
  },
  {
    id: "rdl",
    name: "Rumänisches Kreuzheben",
    sets: 3,
    reps: 10,
    kg: 40,
    why: "Kontrollierte Bewegung für die hintere Muskelkette.",
  },
  {
    id: "split",
    name: "Split Squat",
    sets: 3,
    reps: 8,
    kg: 10,
    why: "Einbeinige Stabilität, passend zur Bewegung beim Laufen.",
  },
  {
    id: "calf",
    name: "Wadenheben",
    sets: 3,
    reps: 12,
    kg: 20,
    why: "Eine einfache Ergänzung für den Unterschenkel.",
  },
  {
    id: "row",
    name: "Rudern",
    sets: 3,
    reps: 10,
    kg: 25,
    why: "Oberkörper und Haltung als Ausgleich zum Laufen.",
  },
];
export function demoSnapshot(): Snapshot {
  const today = dateKey(),
    start = mondayOf(today);
  const plan: Plan = {
    id: 1,
    week_start: start,
    mode: "demo",
    previous_id: null,
    can_undo: false,
    reasons: [
      "Beispielplan: 20 km auf vier Lauftage verteilt. Keine persönlichen Trainingsdaten ausgewertet.",
    ],
    days: Array.from({ length: 7 }, (_, i) => ({
      date: addDays(start, i),
      kind: [0, 1, 3, 6].includes(i) ? "easy" : "rest",
      km: [0, 1, 3, 6].includes(i) ? 5 : 0,
      completed: false,
    })),
  };
  const runs = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    client_id: `example-${i}`,
    date: addDays(start, -3 - i * 3),
    distance_km: [4, 6, 5, 4][i % 4],
    duration_min: [26, 40, 33, 26][i % 4],
    rpe: [4, 5, 3, 4][i % 4],
    pain_locations: [],
  }));
  return {
    profile: {
      id: 0,
      name: "Alex",
      goal: "Regelmäßig laufen und stärker werden",
      weekly_km: 20,
      days_per_week: 4,
      blocked_weekdays: [],
    },
    runs,
    plan,
  };
}

/** A transparent browser-only simulation; the backend owns actual hybrid planning. */
export function adaptDemo(snapshot: Snapshot, today = dateKey()): Plan {
  const { profile, runs } = snapshot,
    start = mondayOf(today);
  const previous = snapshot.plan?.week_start === start ? snapshot.plan : null;
  const available = [0, 2, 4, 6, 1, 3, 5].filter(
    (i) =>
      !profile.blocked_weekdays.includes(
        (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const)[i],
      ),
  );
  const count = Math.min(profile.days_per_week ?? 0, available.length, 6),
    weekly = profile.weekly_km ?? 0;
  if (count < 4 || weekly <= 0)
    throw new Error(
      "Bitte gib einen positiven Wochenumfang und mindestens vier verfügbare Lauftage an.",
    );
  const selected = available.slice(0, count),
    perRun = Math.floor((weekly / count) * 10) / 10;
  const days = Array.from({ length: 7 }, (_, i) =>
    previous
      ? structuredClone(previous.days[i])
      : {
          date: addDays(start, i),
          kind: (selected.includes(i)
            ? "easy"
            : "rest") as Plan["days"][number]["kind"],
          km: selected.includes(i) ? perRun : 0,
          completed: false,
        },
  );
  for (const [i, day] of days.entries()) {
    const logs = runs.filter((r) => r.date === day.date);
    if (logs.length) {
      day.km = logs.reduce((s, r) => s + r.distance_km, 0);
      day.completed = true;
      day.kind = "easy";
    } else if (!previous && day.date < today) {
      day.km = 0;
      day.kind = "rest";
    }
    if (day.date > today) {
      day.km = Math.min(day.km, weekly * 0.3);
      if (
        profile.blocked_weekdays.includes(
          (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const)[i],
        )
      ) {
        day.km = 0;
        day.kind = "rest";
      }
    }
  }
  const recent = runs.filter(
    (r) => r.date >= addDays(today, -6) && r.date <= today,
  );
  const newHard = recent.some(
    (r) => r.rpe >= 8 && !previous?.source_ids?.includes(r.id),
  );
  const reasons = [
    "Demo-Plan aus deinen Profilvorgaben. Keine KI-Anfrage und keine automatische Umfangssteigerung.",
  ];
  if (newHard) {
    for (const day of days) {
      if (day.date > today) {
        day.km = Math.floor(day.km * 0.8 * 10) / 10;
        day.kind = day.km ? "easy" : "rest";
      }
    }
    reasons.push(
      "Demo-Regel: neue Anstrengung ab 8/10. Verbleibenden Umfang um 20 % reduziert.",
    );
  }
  if (recent.some((r) => r.pain_locations.length)) {
    for (const day of days) {
      if (day.date > today) {
        day.km = 0;
        day.kind = "rest";
      }
    }
    reasons.push(
      "Demo-Regel: Schmerzen gemeldet. Zukünftige Laufeinheiten ausgesetzt.",
    );
  }
  const slots = Math.max(
    0,
    count - days.filter((d) => d.date <= today && d.km > 0).length,
  );
  days
    .filter((d) => d.date > today && d.km > 0)
    .slice(slots)
    .forEach((d) => {
      d.km = 0;
      d.kind = "rest";
    });
  const remaining = Math.max(
      0,
      weekly -
        days.filter((d) => d.date <= today).reduce((sum, d) => sum + d.km, 0),
    ),
    future = days
      .filter((d) => d.date > today)
      .reduce((sum, d) => sum + d.km, 0);
  if (future > remaining)
    days.forEach((d) => {
      if (d.date > today) {
        d.km = Math.floor(((d.km * remaining) / future) * 10) / 10;
        if (!d.km) d.kind = "rest";
      }
    });
  return {
    id: (previous?.id ?? 0) + 1,
    week_start: start,
    days,
    reasons,
    mode: "demo",
    previous_id: previous?.id ?? null,
    can_undo: !!previous,
    source_ids: runs.map((r) => r.id),
    changes: previous
      ? previous.days.flatMap((before, i) => {
          const after = days[i];
          return before.km !== after.km || before.kind !== after.kind
            ? [{ date: after.date, before, after }]
            : [];
        })
      : [],
  };
}

export function restoreDemo(
  snapshot: Snapshot,
  previous: Plan,
  today = dateKey(),
): Plan {
  const baseline = adaptDemo(snapshot, today),
    recent = snapshot.runs.filter(
      (r) => r.date >= addDays(today, -6) && r.date <= today,
    );
  const fail = () => {
    throw new Error(
      "Diese Planversion passt nicht zu deinen aktuellen Angaben. Bitte den aktuellen Plan beibehalten.",
    );
  };
  if (previous.week_start !== baseline.week_start) fail();
  const cap = baseline.days
    .filter((d) => d.date > today)
    .reduce((sum, d) => sum + d.km, 0);
  if (
    previous.days
      .filter((d) => d.date > today)
      .reduce((sum, d) => sum + d.km, 0) >
    cap + 0.001
  )
    fail();
  for (const [i, day] of previous.days.entries()) {
    const current = baseline.days[i];
    if (day.date !== current.date) fail();
    if (day.date <= today && JSON.stringify(day) !== JSON.stringify(current))
      fail();
    if (day.date > today) {
      if (
        day.completed !== current.completed ||
        day.km > (snapshot.profile.weekly_km ?? 0) * 0.3 + 0.001
      )
        fail();
      if (
        snapshot.profile.blocked_weekdays.includes(
          (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const)[i],
        ) &&
        day.km
      )
        fail();
      if (recent.some((r) => r.pain_locations.length) && day.km) fail();
      if (
        recent.some((r) => r.rpe >= 8) &&
        ["tempo", "interval"].includes(day.kind)
      )
        fail();
    }
  }
  if (
    previous.days.filter((d) => d.km > 0).length >
    (snapshot.profile.days_per_week ?? 0)
  )
    fail();
  return {
    ...structuredClone(previous),
    id: (snapshot.plan?.id ?? 0) + 1,
    previous_id: snapshot.plan?.id ?? null,
    can_undo: true,
    source_ids: snapshot.runs.map((r) => r.id),
    changes: snapshot.plan
      ? snapshot.plan.days.flatMap((before, i) => {
          const after = previous.days[i];
          return before.km !== after.km || before.kind !== after.kind
            ? [{ date: after.date, before, after }]
            : [];
        })
      : [],
    reasons: [
      "Vorherige Demo-Version nach erneuter Prüfung wiederhergestellt.",
    ],
  };
}
