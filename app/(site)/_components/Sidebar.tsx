"use client";
/* The browse sidebar, from the dePAWp design (feedback round):
     [ALL · W · M · UNISEX]       gender: pick any (clothes and ALL)
     RESET FILTERS                once anything is on
     SIZE      −   □ S  □ M …
     PRICE     +   $[min] – $[max]  APPLY
     BRAND     +   [search brands]  □ …
     COLOR     +   …each group picks its own filters (lib/shopGroups)
   Categories moved out to the chip row over the grid (CategoryChips).
   Every choice lives in the URL (?dept=women's&size=small&pmin=10), so the
   server does the filtering and views are shareable. On phones it folds
   behind FILTERS. */
import { useMemo, useState } from "react";
import { SHOP_DEPTS, type Facet, type Filters } from "@/lib/catalog";
import { Icon } from "./Icon";
import { useUrlSelection } from "./useUrlSelection";

const LABEL: Record<Facet, string> = { size: "size", brand: "brand", condition: "condition", occasion: "occasion", color: "color" };
const DEPT_SHORT: Record<string, string> = { "women's": "w", "men's": "m", unisex: "unisex" };
const GENDERS = SHOP_DEPTS.filter(([v]) => v !== "all");

export function priceSummary(min: string, max: string) {
  if (min && max) return `$${min} – $${max}`;
  if (min) return `$${min} and up`;
  return `up to $${max}`;
}

export function Sidebar({
  facets,
  options,
  filters,
  depts,
}: {
  facets: Facet[];
  options: Partial<Record<Facet, string[]>>;
  filters: Filters;
  depts: string[] | null; // null: no gender switch here
}) {
  const keys = useMemo(() => ["dept", ...facets, "pmin", "pmax"], [facets]);
  const fromServer = useMemo(
    () => ({
      dept: depts ?? [],
      ...Object.fromEntries(facets.map((k) => [k, filters[k]])),
      pmin: filters.pmin === null ? [] : [String(filters.pmin)],
      pmax: filters.pmax === null ? [] : [String(filters.pmax)],
    }),
    [depts, facets, filters],
  );
  const { selection, toggle, set, clear } = useUrlSelection(keys, fromServer);
  const sel = (k: string) => selection[k] ?? [];
  const pmin = sel("pmin")[0] ?? "";
  const pmax = sel("pmax")[0] ?? "";
  // size starts open, the rest closed unless something in them is picked
  const [open, setOpen] = useState<Set<string>>(() => new Set(["size", ...facets.filter((k) => filters[k].length), ...(filters.pmin !== null || filters.pmax !== null ? ["price"] : [])]));
  const [shown, setShown] = useState(false); // phones: the whole sidebar
  const flip = (k: string) => setOpen((o) => (o.has(k) ? new Set([...o].filter((x) => x !== k)) : new Set([...o, k])));
  const on = keys.reduce((n, k) => n + sel(k).length, 0);
  const priceOn = pmin !== "" || pmax !== "";

  const section = (key: string, label: string, n: number, body: React.ReactNode) => {
    const isOpen = open.has(key);
    return (
      <section key={key} className="facet">
        <button className="facet-head" aria-expanded={isOpen} onClick={() => flip(key)}>
          <span>
            {label}
            {n > 0 && !isOpen && <i className="facet-n">{n}</i>}
          </span>
          <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
        </button>
        {isOpen && <div className="facet-body">{body}</div>}
      </section>
    );
  };

  const boxes = (key: string, values: string[]) =>
    values.map((v) => {
      const checked = sel(key).includes(v);
      return (
        <label key={v} className={`facet-opt ${checked ? "on" : ""}`}>
          <input type="checkbox" checked={checked} onChange={() => toggle(key, v)} />
          <span className="box" aria-hidden="true">
            {checked && <Icon name="check" />}
          </span>
          {key === "color" && <span className={`swatch sw-${v}`} aria-hidden="true" />}
          <span>{v}</span>
        </label>
      );
    });

  const clearOne = (ks: string[], n: number) =>
    n > 0 && (
      <button className="facet-clear" onClick={() => clear(ks)}>
        clear
      </button>
    );

  return (
    <div className={`sidebar ${shown ? "shown" : ""}`}>
      <button className="sidebar-toggle" aria-expanded={shown} onClick={() => setShown(!shown)}>
        filters{on > 0 && <i className="badge">{on}</i>}
        <Icon name="down" />
      </button>
      <div className="sidebar-body">
        {depts !== null && (
          <div className="seg dept-seg" role="group" aria-label="gender (pick any)">
            <button className={sel("dept").length === 0 ? "on" : ""} aria-pressed={sel("dept").length === 0} onClick={() => set("dept", [])}>
              all
            </button>
            {GENDERS.map(([v, t]) => {
              const picked = sel("dept").includes(v);
              return (
                <button key={v} className={picked ? "on" : ""} aria-pressed={picked} aria-label={t} onClick={() => toggle("dept", v)}>
                  {DEPT_SHORT[v]}
                </button>
              );
            })}
          </div>
        )}
        {on > 0 && (
          <button className="reset-btn" onClick={() => clear(keys)}>
            <Icon name="x" /> reset filters
          </button>
        )}
        {facets.map((k) => {
          if (k === "brand" && options.brand?.length)
            return section(
              "brand",
              "brand",
              sel("brand").length,
              <BrandSearch brands={options.brand}>
                {(shownBrands) => (
                  <>
                    {boxes("brand", shownBrands)}
                    {clearOne(["brand"], sel("brand").length)}
                  </>
                )}
              </BrandSearch>,
            );
          if (!options[k]?.length) return null;
          return section(
            k,
            LABEL[k],
            sel(k).length,
            <>
              {boxes(k, options[k]!)}
              {clearOne([k], sel(k).length)}
            </>,
          );
        })}
        {section(
          "price",
          priceOn ? `price: ${priceSummary(pmin, pmax)}` : "price",
          priceOn ? 1 : 0,
          <PriceRange
            key={`${pmin}-${pmax}`}
            min={pmin}
            max={pmax}
            onApply={(lo, hi) => {
              set("pmin", lo === "" ? [] : [lo]);
              // set() builds on the latest local selection, so both ends land in one URL
              set("pmax", hi === "" ? [] : [hi]);
            }}
          />,
        )}
      </div>
    </div>
  );
}

/* The brand list gets long, so it has its own search box. */
function BrandSearch({ brands, children }: { brands: string[]; children: (shown: string[]) => React.ReactNode }) {
  const [q, setQ] = useState("");
  const shown = brands.filter((b) => b.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input className="facet-search" type="search" placeholder="search brands" aria-label="search brands" value={q} onChange={(e) => setQ(e.target.value)} />
      {shown.length ? children(shown) : <p className="facet-none">no brand matches &ldquo;{q}&rdquo;</p>}
    </>
  );
}

/* min and max in whole dollars; either end can be left empty */
function PriceRange({ min, max, onApply }: { min: string; max: string; onApply: (min: string, max: string) => void }) {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const clean = (v: string) => v.replace(/[^\d]/g, "");
  return (
    <form
      className="price-range"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(clean(lo), clean(hi));
      }}
    >
      <div className="price-ends">
        <span className="dollar-in">
          $<input inputMode="numeric" value={lo} onChange={(e) => setLo(clean(e.target.value))} placeholder="min" aria-label="minimum price" />
        </span>
        <span aria-hidden="true">–</span>
        <span className="dollar-in">
          $<input inputMode="numeric" value={hi} onChange={(e) => setHi(clean(e.target.value))} placeholder="max" aria-label="maximum price" />
        </span>
      </div>
      <div className="price-actions">
        <button className="price-go">apply</button>
        {(min || max) && (
          <button type="button" className="facet-clear" onClick={() => onApply("", "")}>
            clear
          </button>
        )}
      </div>
    </form>
  );
}
