import { describe, expect, it } from "vitest";
import { dot, normalize, scoreListings, semanticMatches } from "./semanticRank";

describe("vectors", () => {
  it("normalize makes unit length, so dot is cosine", () => {
    const v = normalize([3, 4]);
    expect(dot(v, v)).toBeCloseTo(1, 6);
    expect(dot(normalize([1, 0]), normalize([0, 1]))).toBeCloseTo(0, 6);
  });
  it("refuses a zero vector and mismatched lengths", () => {
    expect(() => normalize([0, 0])).toThrow();
    expect(() => dot([1], [1, 2])).toThrow();
  });
});

describe("scoreListings", () => {
  it("a listing scores as its best photo", () => {
    const q = normalize([1, 0]);
    const s = scoreListings(q, [
      { listingId: "a", vector: normalize([0, 1]) },
      { listingId: "a", vector: normalize([1, 1]) },
      { listingId: "b", vector: normalize([1, 0]) },
    ]);
    expect(s.get("a")).toBeCloseTo(Math.SQRT1_2, 6);
    expect(s.get("b")).toBeCloseTo(1, 6);
  });
});

/* a background of ordinary photos around 0.21, plus whatever the test adds */
const scores = (extra: Record<string, number>) => {
  const m = new Map<string, number>();
  for (let i = 0; i < 60; i++) m.set(`bg${i}`, 0.2 + (i % 5) * 0.005);
  for (const [k, v] of Object.entries(extra)) m.set(k, v);
  return m;
};

describe("semanticMatches", () => {
  it("returns the photos that stand out, best first", () => {
    expect(semanticMatches(scores({ red1: 0.3, red2: 0.29, meh: 0.23 }))).toEqual(["red1", "red2"]);
  });
  it("returns nothing when even the best photo is weak", () => {
    expect(semanticMatches(scores({ closest: 0.26 }))).toEqual([]);
  });
  it("handles no scores, and a single listing", () => {
    expect(semanticMatches(new Map())).toEqual([]);
    expect(semanticMatches(new Map([["only", 0.3]]))).toEqual(["only"]);
    expect(semanticMatches(new Map([["only", 0.2]]))).toEqual([]);
  });
});
