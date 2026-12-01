import { describe, expect, it } from "vitest";
import {
  dateKey,
  mondayOf,
  progressWeight,
  parseSSE,
  summarizeWeeks,
} from "./training";
describe("training behaviour", () => {
  it("uses Vienna calendar dates and Monday weeks", () => {
    expect(dateKey(new Date("2026-11-30T23:30:00Z"))).toBe("2026-12-01");
    expect(mondayOf("2026-12-06")).toBe("2026-11-30");
    expect(mondayOf("2027-01-01")).toBe("2026-12-28");
  });
  it("increases only after three complete sets with reserve", () => {
    expect(
      progressWeight(
        [
          { kg: 60, reps: 10, rir: 2 },
          { kg: 60, reps: 10, rir: 1 },
          { kg: 60, reps: 10, rir: 1 },
        ],
        10,
      ),
    ).toBe(62.5);
    expect(
      progressWeight(
        [
          { kg: 60, reps: 10, rir: 0 },
          { kg: 60, reps: 10, rir: 2 },
          { kg: 60, reps: 10, rir: 2 },
        ],
        10,
      ),
    ).toBe(60);
    expect(progressWeight([{ kg: 60, reps: 10, rir: 2 }], 10)).toBe(60);
    expect(progressWeight([], 10)).toBe(0);
  });
  it("buffers split SSE events and CRLF boundaries without losing tokens", () => {
    const first = parseSSE('data: {"type":"token","text":"Hal');
    expect(first.events).toEqual([]);
    const next = parseSSE(first.rest + 'lo"}\r\n\r\ndata: {"type":"done"}\n\n');
    expect(next.events).toEqual([
      { type: "token", text: "Hallo" },
      { type: "done" },
    ]);
    expect(next.rest).toBe("");
  });
  it("counts completed distance in the correct week", () => {
    const result = summarizeWeeks(
      [
        { date: "2026-12-01", distance_km: 4 },
        { date: "2026-11-29", distance_km: 6 },
      ],
      "2026-12-01",
    );
    expect(result.at(-1)?.km).toBe(4);
    expect(result.at(-2)?.km).toBe(6);
  });
});
