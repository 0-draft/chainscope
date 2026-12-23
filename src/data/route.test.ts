import { describe, expect, it } from "vitest";
import { points } from "./route";

describe("route", () => {
  it("has six points lettered in order", () => {
    expect(points.map((p) => p.letter).join("")).toBe("ABCDEF");
    expect(new Set(points.map((p) => p.id)).size).toBe(points.length);
  });

  it("gives every incident a real date, sources, and both halves of the answer", () => {
    for (const p of points) {
      expect(new Date(p.date).toISOString().slice(0, 10), p.id).toBe(p.date);
      expect(p.sources.length, p.id).toBeGreaterThanOrEqual(2);
      for (const s of p.sources) expect(s.url, p.id).toMatch(/^https:\/\//);
      expect(p.helps.length, p.id).toBeGreaterThan(0);
      expect(p.doesNot.length, p.id).toBeGreaterThan(0);
    }
  });
});
