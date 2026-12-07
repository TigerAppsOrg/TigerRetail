/* The shopper's top-level categories (the nav's ALL · CLOTHES · DORM · SCHOOL · OTHER).
   Each groups one or more catalog sections and decides its own sidebar: which
   "category" checkboxes it lists and which filters it offers. Listings keep
   their section and sub; this is only how browsing slices them. */
import type { Section } from "@/components/campus-map/types";
import { isSection, subsOf, type Facet } from "./catalog";

export type GroupId = "all" | "clothes" | "dorm" | "school" | "misc";

/* One checkbox in the sidebar's CATEGORY list. It matches listings in
   `section` whose sub is one of `subs` (every sub when `subs` is left out),
   plus every listing in the `alsoSections`. */
export interface CategoryOption {
  label: string;
  section: Section;
  subs?: string[];
  alsoSections?: Section[];
}

export interface ShopGroup {
  id: GroupId;
  label: string; // what the nav shows
  sections: Section[];
  categories: CategoryOption[];
  facets: Facet[]; // sidebar filters, in order, after CATEGORY
  departments: boolean; // the ALL · W · M · UNISEX switch (pick any)
}

export const SHOP_GROUPS: ShopGroup[] = [
  {
    id: "all",
    label: "all",
    sections: ["clothing", "special occasions", "jewelry", "dorm", "school supplies", "everything else"],
    // the same four as the nav; "clothes" covers everything the CLOTHES tab does
    categories: [
      { label: "clothes", section: "clothing", alsoSections: ["special occasions", "jewelry"] },
      { label: "dorm", section: "dorm" },
      { label: "school", section: "school supplies" },
      { label: "other", section: "everything else" },
    ],
    // feedback round: size and gender on ALL too (it holds every piece of clothing)
    facets: ["size", "color", "brand", "condition"],
    departments: true,
  },
  {
    id: "clothes",
    label: "clothes",
    // special-occasion outfits and jewelry are things you wear, so they live here;
    // the OCCASION filter finds the formal and lawnparties pieces
    sections: ["clothing", "special occasions", "jewelry"],
    categories: [
      { label: "tops", section: "clothing", subs: ["tops"] },
      { label: "bottoms", section: "clothing", subs: ["bottoms"] },
      { label: "dresses", section: "clothing", subs: ["dresses/rompers"] },
      { label: "outerwear", section: "clothing", subs: ["outerwear"] },
      { label: "shoes", section: "clothing", subs: ["shoes"] },
      { label: "bags & accessories", section: "clothing", subs: ["bags & accessories"] },
      { label: "jewelry", section: "jewelry" },
    ],
    facets: ["size", "color", "brand", "occasion"],
    departments: true,
  },
  {
    id: "dorm",
    label: "dorm",
    sections: ["dorm"],
    categories: [
      { label: "furniture", section: "dorm", subs: ["furniture"] },
      // "decoration" is the older name; listings posted under it show here too
      { label: "wall decor", section: "dorm", subs: ["wall decor", "decoration"] },
      { label: "lighting", section: "dorm", subs: ["lighting"] },
      { label: "bedding", section: "dorm", subs: ["bedding"] },
      { label: "storage", section: "dorm", subs: ["storage"] },
      { label: "kitchen", section: "dorm", subs: ["kitchen"] },
      { label: "essentials", section: "dorm", subs: ["essentials"] },
    ],
    facets: ["color", "brand", "condition"],
    departments: false,
  },
  {
    id: "school",
    label: "school",
    sections: ["school supplies"],
    categories: [
      { label: "textbooks", section: "school supplies", subs: ["textbooks"] },
      { label: "stationery", section: "school supplies", subs: ["stationery"] },
      { label: "electronics", section: "school supplies", subs: ["electronics"] },
      { label: "lab gear", section: "school supplies", subs: ["lab gear"] },
    ],
    facets: ["color", "brand", "condition"],
    departments: false,
  },
  {
    id: "misc",
    label: "other", // was "misc.": the feedback found it unclear
    sections: ["everything else"],
    categories: [], // one kind of thing: no category list
    facets: ["color", "brand", "condition"],
    departments: false,
  },
];

const BY_SECTION: Partial<Record<Section, GroupId>> = {
  clothing: "clothes",
  "special occasions": "clothes",
  jewelry: "clothes",
  dorm: "dorm",
  "school supplies": "school",
  "everything else": "misc",
};

/* ?cat= → group. Also takes the older section names (?cat=clothing), so
   existing links and bookmarks still land in the right place. */
export function groupFor(cat: string | null | undefined): ShopGroup {
  const id = SHOP_GROUPS.some((g) => g.id === cat) ? (cat as GroupId) : cat && isSection(cat) ? (BY_SECTION[cat] ?? "all") : "all";
  return SHOP_GROUPS.find((g) => g.id === id)!;
}

export const groupOfSection = (section: string) => groupFor(section);

export function inCategory(l: { section: string; sub: string }, c: CategoryOption): boolean {
  if (c.alsoSections?.some((s) => s === l.section)) return true;
  return l.section === c.section && (!c.subs || c.subs.includes(l.sub));
}

/* /browse link for a group, optionally narrowed to one listing's category */
export function groupHref(group: GroupId, category?: string): string {
  const p = new URLSearchParams();
  if (group !== "all") p.set("cat", group);
  if (category) p.set("type", category);
  return `/browse${p.size ? `?${p}` : ""}`;
}

/* the CATEGORY checkbox a listing falls under in its group, if any */
export function categoryOf(l: { section: string; sub: string }): { group: GroupId; label: string | null } {
  const g = groupOfSection(l.section);
  return { group: g.id, label: g.categories.find((c) => inCategory(l, c))?.label ?? null };
}

/* What the sell form offers once a seller picks one of the nav's categories:
   the same types the browse sidebar lists, each pinned to the section and
   sub a listing is stored under. A sidebar category that covers a whole
   section (jewelry) offers each of its kinds ("jewelry: rings"). */
export interface SellType {
  label: string;
  section: Section;
  sub: string;
}
export function sellTypes(group: GroupId): SellType[] {
  const g = SHOP_GROUPS.find((x) => x.id === group);
  if (!g || g.id === "all") return [];
  if (!g.categories.length) return g.sections.flatMap((s) => subsOf(s).map((sub) => ({ label: sub, section: s, sub })));
  return g.categories.flatMap((c) =>
    c.subs ? [{ label: c.label, section: c.section, sub: c.subs[0] }] : subsOf(c.section).map((sub) => ({ label: `${c.label}: ${sub}`, section: c.section, sub })),
  );
}
