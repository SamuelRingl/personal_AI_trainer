import { expect, it } from "vitest";
import { demoSnapshot, adaptDemo } from "./demo";
it("applies a hard run once and preserves its recorded distance", () => {
  const data = demoSnapshot();
  const date = data.plan!.week_start;
  data.runs.push({
    id: 99,
    client_id: "hard",
    date,
    distance_km: 4,
    duration_min: 30,
    rpe: 9,
    pain_locations: [],
  });
  const first = adaptDemo(data, date);
  expect(first.days.find((d) => d.date === date)?.km).toBe(4);
  const second = adaptDemo({ ...data, plan: first }, date);
  expect(second.days).toEqual(first.days);
});
it("pauses future runs on pain without changing past dates", () => {
  const data = demoSnapshot(),
    date = data.plan!.week_start;
  data.runs.push({
    id: 99,
    client_id: "pain",
    date,
    distance_km: 4,
    duration_min: 30,
    rpe: 5,
    pain_locations: ["Knie"],
  });
  const plan = adaptDemo(data, date);
  expect(plan.days.filter((d) => d.date > date).every((d) => d.km === 0)).toBe(
    true,
  );
  expect(plan.days[0].km).toBe(4);
});

import { restoreDemo } from "./demo";
it("does not undo a pain pause caused by a log from yesterday", () => {
  const data = demoSnapshot(),
    today = data.plan!.days[2].date,
    previous = structuredClone(data.plan!);
  data.runs.push({
    id: 111,
    client_id: "yesterday-pain",
    date: data.plan!.days[1].date,
    distance_km: 4,
    duration_min: 30,
    rpe: 5,
    pain_locations: ["Knie"],
  });
  data.plan = adaptDemo(data, today);
  expect(() => restoreDemo(data, previous, today)).toThrow(
    "nicht zu deinen aktuellen Angaben",
  );
});
it("does not restore a future run on a newly blocked weekday", () => {
  const data = demoSnapshot(),
    today = data.plan!.week_start,
    previous = structuredClone(data.plan!);
  data.profile.blocked_weekdays = ["thu"];
  data.plan = adaptDemo(data, today);
  expect(() => restoreDemo(data, previous, today)).toThrow(
    "nicht zu deinen aktuellen Angaben",
  );
});
it("describes the actual restoration instead of retaining an old change list", () => {
  const data = demoSnapshot(),
    previous = structuredClone(data.plan!),
    today = data.plan!.week_start;
  previous.changes = [
    {
      date: today,
      before: { ...previous.days[0], km: 99 },
      after: previous.days[0],
    },
  ];
  const restored = restoreDemo(data, previous, today);
  expect(restored.changes).toEqual([]);
});
