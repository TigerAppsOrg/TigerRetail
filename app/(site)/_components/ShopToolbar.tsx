"use client";
/* Above the grid:  [ALL | FOR YOU | NEWLY ADDED]          MAP   SORT: [LOW TO HIGH ⌄]
   Each is one URL param (tab, view, sort), so views stay shareable. */
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { SORTS } from "@/lib/catalog";
import { Icon } from "./Icon";

export const TABS: [string, string][] = [
  ["all", "all"],
  ["foryou", "for you"],
  ["new", "newly added"],
];

export function ShopToolbar({ tab, view, sort, total }: { tab: string; view: "list" | "map"; sort: string; total: number }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const setParam = (k: string, v: string | null) => {
    const p = new URLSearchParams(window.location.search);
    if (v) p.set(k, v);
    else p.delete(k);
    p.delete("n");
    startTransition(() => router.replace(`${path}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };

  return (
    <div className={`shop-top ${pending ? "busy" : ""}`}>
      <div className="seg solid" role="group" aria-label="show">
        {TABS.map(([v, t]) => (
          <button key={v} className={tab === v ? "on" : ""} aria-pressed={tab === v} onClick={() => setParam("tab", v === "all" ? null : v)}>
            {t}
          </button>
        ))}
      </div>
      <div className="shop-tools">
        <span className="shop-count">
          {total} item{total === 1 ? "" : "s"}
        </span>
        <button className={`map-btn ${view === "map" ? "on" : ""}`} aria-pressed={view === "map"} onClick={() => setParam("view", view === "map" ? null : "map")}>
          <Icon name="map" />
          {view === "map" ? "grid" : "map"}
        </button>
        <label className="sort">
          sort:
          {/* the box shows the pick in caps (the design); the menu itself lists sentence case */}
          <span className="sort-box">
            <span className="sort-now" aria-hidden="true">
              {SORTS.find(([v]) => v === sort)?.[1] ?? SORTS[0][1]}
            </span>
            <select aria-label="sort" value={sort} onChange={(e) => setParam("sort", e.target.value === "recency" ? null : e.target.value)}>
              {SORTS.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
            <Icon name="down" />
          </span>
        </label>
      </div>
    </div>
  );
}
