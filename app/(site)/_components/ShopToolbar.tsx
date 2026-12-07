"use client";
/* Above the grid:  [ALL | FOR YOU]   ⇤ HIDE FILTERS     158 ITEMS  [▦ GRID | ⌖ MAP]  SORT: [NEWEST ⌄]
   NEWLY ADDED is gone (the feedback called it redundant with sorting by
   newest). Each choice is one URL param (tab, view, sort), so views stay
   shareable. While searching, sort starts on BEST MATCH. */
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { SEARCH_SORT, SORTS } from "@/lib/catalog";
import { Icon } from "./Icon";
import { useSidebarToggle } from "./ShopFrame";

export const TABS: [string, string][] = [
  ["all", "all"],
  ["foryou", "for you"],
];

export function ShopToolbar({
  tab,
  view,
  sort,
  total,
  searching,
}: {
  tab: string;
  view: "list" | "map";
  sort: string;
  total: number;
  searching: boolean;
}) {
  const { hidden: sideHidden, toggle: onToggleSide } = useSidebarToggle();
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const defaultSort = searching ? "relevance" : "recency";
  const sorts = searching ? [SEARCH_SORT, ...SORTS] : SORTS;
  const setParam = (k: string, v: string | null) => {
    const p = new URLSearchParams(window.location.search);
    if (v) p.set(k, v);
    else p.delete(k);
    p.delete("n");
    startTransition(() => router.replace(`${path}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };

  return (
    <div className={`shop-top ${pending ? "busy" : ""}`}>
      <div className="shop-tools">
        <div className="seg solid" role="group" aria-label="show">
          {TABS.map(([v, t]) => (
            <button key={v} className={tab === v ? "on" : ""} aria-pressed={tab === v} onClick={() => setParam("tab", v === "all" ? null : v)}>
              {t}
            </button>
          ))}
        </div>
        <button className="side-btn" aria-pressed={!sideHidden} onClick={onToggleSide}>
          <Icon name={sideHidden ? "fwd" : "back"} />
          {sideHidden ? "show filters" : "hide filters"}
        </button>
      </div>
      <div className="shop-tools">
        <span className="shop-count">
          {total} item{total === 1 ? "" : "s"}
        </span>
        <div className="seg viewswitch" role="group" aria-label="show results as">
          <button className={view === "list" ? "on" : ""} aria-pressed={view === "list"} onClick={() => setParam("view", null)}>
            <Icon name="grid" /> grid
          </button>
          <button className={view === "map" ? "on" : ""} aria-pressed={view === "map"} onClick={() => setParam("view", "map")}>
            <Icon name="map" /> map
          </button>
        </div>
        <label className="sort">
          sort:
          {/* the box shows the pick in caps (the design); the menu itself lists sentence case */}
          <span className="sort-box">
            <span className="sort-now" aria-hidden="true">
              {sorts.find(([v]) => v === sort)?.[1] ?? sorts[0][1]}
            </span>
            <select aria-label="sort" value={sort} onChange={(e) => setParam("sort", e.target.value === defaultSort ? null : e.target.value)}>
              {sorts.map(([v, t]) => (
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
