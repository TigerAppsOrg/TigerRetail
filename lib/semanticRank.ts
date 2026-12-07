/* Semantic search ranking: pure math, no model, so it's unit-testable.

   CLIP puts a photo and a sentence in the same 512-number space; how close
   the two vectors point (cosine similarity) says how well the words describe
   the photo. Every vector here is L2-normalised first, so cosine is just the
   dot product.

   Raw CLIP scores sit in a narrow band (about 0.15–0.35 for text vs photo)
   and their level shifts from query to query, so "is this a match" is
   decided by how far a photo stands out from all the others for that query,
   with a floor on the best score so a query that matches nothing returns
   nothing. */

export function normalize(v: ArrayLike<number>): Float32Array {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += v[i] * v[i];
  n = Math.sqrt(n);
  if (!n) throw new Error("normalize: zero vector");
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] / n;
  return out;
}

export function dot(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (a.length !== b.length) throw new Error(`dot: length ${a.length} vs ${b.length}`);
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

/* A listing can have several photos; it scores as its best one. */
export function scoreListings(query: ArrayLike<number>, photos: { listingId: string; vector: ArrayLike<number> }[]): Map<string, number> {
  const best = new Map<string, number>();
  for (const p of photos) {
    const s = dot(query, p.vector);
    if (s > (best.get(p.listingId) ?? -Infinity)) best.set(p.listingId, s);
  }
  return best;
}

export interface MatchRule {
  topFloor: number; // if even the best photo scores below this, the query matches nothing
  minZ: number; // a match stands out this many standard deviations above the average photo
}
/* Tuned on the dev marketplace's 223 real listing photos (Dec 2026):
   "red dress" → the 5 red tops/dresses + 1 pink dress; "earrings" → hoops
   and a bracelet; "blue jeans" → jeans; "spaceship" → nothing (best 0.263).
   A fixed cosine cut failed: scores bunch in 0.19–0.33 and "something for
   formals" matched 103 items. Standing out from the rest is the signal. */
export const DEFAULT_RULE: MatchRule = { topFloor: 0.265, minZ: 2.2 };

/* Listing ids that match, best first. */
export function semanticMatches(scores: Map<string, number>, rule: MatchRule = DEFAULT_RULE): string[] {
  const v = [...scores.values()];
  if (!v.length) return [];
  const top = Math.max(...v);
  if (top < rule.topFloor) return [];
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
  // one listing, or all alike: nothing to stand out from, so the floor decides
  const cut = sd > 0 ? Math.max(rule.topFloor - 0.02, mean + rule.minZ * sd) : rule.topFloor;
  return [...scores.entries()]
    .filter(([, s]) => s >= cut)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}
