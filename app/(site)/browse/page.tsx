import Link from "next/link";
import { Suspense } from "react";
import { getViewer } from "@/lib/auth";
import { browse, mapFor, savedIds } from "@/lib/data";
import { deptsFromParam, filtersFromParams } from "@/lib/catalog";
import { groupFor } from "@/lib/shopGroups";
import { CategoryChips } from "../_components/CategoryChips";
import { Results, moreHref } from "../_components/Results";
import { ShopFrame } from "../_components/ShopFrame";
import { ShopToolbar } from "../_components/ShopToolbar";
import { Sidebar } from "../_components/Sidebar";
import { LiveMap } from "../map/LiveMap";

/* 60 a page: divisible by every column count the grid can have (2–5, 6 just
   in case), so rows are always full until the very end of the results */
const PAGE = 60;

/* A shop group (ALL, CLOTHES, DORM, SCHOOL, OTHER) or a search: the sidebar of
   filters on the left (hideable), the tabs, sort and category chips over a
   grid (or the campus map). A search matches titles and, through photo
   search (lib/semantic), what the photos show. */
export default function BrowsePage({ searchParams }: PageProps<"/browse">) {
  return (
    <Suspense
      fallback={
        <div className="wf">
          <div className="shop">
            <p className="sub">loading listings…</p>
          </div>
        </div>
      }
    >
      <Browse searchParams={searchParams} />
    </Suspense>
  );
}

async function Browse({ searchParams }: { searchParams: PageProps<"/browse">["searchParams"] }) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const many = (k: string) => (Array.isArray(q[k]) ? (q[k] as string[]) : q[k] ? [q[k] as string] : []);
  const search = one("q").trim();
  const group = groupFor(search ? null : one("cat"));
  // older links name a section's sub (?cat=clothing&sub=tops); they read as categories
  const pickedNames = [...many("type"), ...many("sub")];
  const picked = group.categories.filter((c) => pickedNames.includes(c.label) || c.subs?.some((s) => pickedNames.includes(s)));
  const depts = group.departments ? deptsFromParam(q.dept) : [];
  const tab = one("tab") === "foryou" ? "foryou" : "all";
  const view = one("view") === "map" ? "map" : "list";
  const filters = filtersFromParams(q);
  // a search sorts by best match unless you pick another order; best match
  // means nothing without one
  if (search && !one("sort")) filters.sort = "relevance";
  if (!search && filters.sort === "relevance") filters.sort = "recency";
  const limit = Math.min(Math.max(Number(q.n) || PAGE, PAGE), 400);
  const viewer = await getViewer();
  const result = await browse({ sections: group.sections, categories: picked, tab, viewer: viewer?.netid ?? null, depts, q: search, filters, limit });
  const map = view === "map" ? await mapFor(result.matches) : null;
  // which cards show as already in the cart
  const saved = viewer ? await savedIds(viewer.netid, result.items.map((l) => l.id)) : new Set<string>();

  return (
    <div className="wf">
      <ShopFrame side={<Sidebar facets={group.facets} options={result.options} filters={filters} depts={group.departments ? depts : null} />}>
        {search && (
          <div className="crumb shop-crumb">
            search: <b>{search}</b> &middot;{" "}
            <Link className="crumb-link" href="/browse">
              clear search
            </Link>
          </div>
        )}
        {result.photoSearchError && (
          <p className="errbox" role="status">
            Photo search isn&rsquo;t working right now, so these are title matches only. ({result.photoSearchError})
          </p>
        )}
        <ShopToolbar tab={tab} view={view} sort={filters.sort} total={result.total} searching={!!search} />
        <CategoryChips categories={group.categories.map((c) => c.label)} picked={picked.map((c) => c.label)} />
        {map ? (
          <div className="map-embed">
            <LiveMap sellers={map.sellers} listings={map.listings} filtersOutside />
          </div>
        ) : (
          <Results result={result} viewer={viewer?.netid ?? null} saved={saved} moreHref={moreHref("/browse", q, result.items.length, PAGE)} />
        )}
      </ShopFrame>
    </div>
  );
}
