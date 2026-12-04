"use client";
/* The browse sidebar, from the dePAWp design:
     [ALL · W · M · UNISEX]       (clothes only)
     CATEGORY  −   □ tops  □ bottoms …
     COLOR     +
     BRAND     +   …each group picks its own filters (lib/shopGroups)
   Every choice lives in the URL (?type=tops&color=black), so the server does
   the filtering and views are shareable. On phones it folds behind FILTERS. */
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { PRICE_BANDS, SHOP_DEPTS, type Facet, type Filters } from "@/lib/catalog";
import { Icon } from "./Icon";
import { useUrlSelection } from "./useUrlSelection";

const LABEL: Record<Facet, string> = { size: "size", brand: "brand", price: "price", condition: "condition", occasion: "occasion", color: "color" };
const DEPT_SHORT: Record<string, string> = { all: "all", "women's": "w", "men's": "m", unisex: "unisex" };
const fmt = (k: Facet, v: string) => (k === "price" ? (PRICE_BANDS.find(([b]) => b === v)?.[1] ?? v) : v);

export function Sidebar({
  categories,
  picked,
  facets,
  options,
  filters,
  dept,
}: {
  categories: string[]; // this group's CATEGORY checkboxes
  picked: string[];
  facets: Facet[];
  options: Partial<Record<Facet, string[]>>;
  filters: Filters;
  dept: string | null; // null: no department switch here
}) {
  const keys = useMemo(() => ["type", ...facets], [facets]);
  const fromServer = useMemo(() => ({ type: picked, ...Object.fromEntries(facets.map((k) => [k, filters[k]])) }), [picked, facets, filters]);
  const { selection, toggle, clear } = useUrlSelection(keys, fromServer);
  const router = useRouter();
  const path = usePathname();
  const [, startTransition] = useTransition();
  const sel = (k: string) => selection[k] ?? [];
  // CATEGORY starts open, the rest closed unless something in them is picked
  const [open, setOpen] = useState<Set<string>>(() => new Set(["type", ...facets.filter((k) => filters[k].length)]));
  const [shown, setShown] = useState(false); // phones: the whole sidebar
  const flip = (k: string) => setOpen((o) => (o.has(k) ? new Set([...o].filter((x) => x !== k)) : new Set([...o, k])));

  const setDept = (v: string) => {
    const p = new URLSearchParams(window.location.search);
    if (v === "all") p.delete("dept");
    else p.set("dept", v);
    p.delete("n");
    startTransition(() => router.replace(`${path}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };

  const groups = [
    ...(categories.length ? [{ key: "type", label: "category", values: categories, show: (v: string) => v }] : []),
    ...facets.filter((k) => options[k]?.length).map((k) => ({ key: k as string, label: LABEL[k], values: options[k]!, show: (v: string) => fmt(k, v) })),
  ];
  const on = keys.reduce((n, k) => n + sel(k).length, 0);

  return (
    <div className={`sidebar ${shown ? "shown" : ""}`}>
      <button className="sidebar-toggle" aria-expanded={shown} onClick={() => setShown(!shown)}>
        filters{on > 0 && <i className="badge">{on}</i>}
        <Icon name="down" />
      </button>
      <div className="sidebar-body">
        {dept !== null && (
          <div className="seg dept-seg" role="group" aria-label="department">
            {SHOP_DEPTS.map(([v, t]) => (
              <button key={v} className={dept === v ? "on" : ""} aria-pressed={dept === v} aria-label={t} onClick={() => setDept(v)}>
                {DEPT_SHORT[v]}
              </button>
            ))}
          </div>
        )}
        {groups.map(({ key, label, values, show }) => {
          const isOpen = open.has(key);
          const n = sel(key).length;
          return (
            <section key={key} className="facet">
              <button className="facet-head" aria-expanded={isOpen} onClick={() => flip(key)}>
                <span>
                  {label}
                  {n > 0 && !isOpen && <i className="facet-n">{n}</i>}
                </span>
                <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && (
                <div className="facet-body">
                  {values.map((v) => {
                    const checked = sel(key).includes(v);
                    return (
                      <label key={v} className={`facet-opt ${checked ? "on" : ""}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggle(key, v)} />
                        <span className="box" aria-hidden="true">
                          {checked && <Icon name="check" />}
                        </span>
                        {key === "color" && <span className={`swatch sw-${v}`} aria-hidden="true" />}
                        <span>{show(v)}</span>
                      </label>
                    );
                  })}
                  {n > 0 && (
                    <button className="facet-clear" onClick={() => clear([key])}>
                      clear
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
        {on > 0 && (
          <button className="facet-clear all" onClick={() => clear(keys)}>
            clear all filters
          </button>
        )}
      </div>
    </div>
  );
}
