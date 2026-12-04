import Link from "next/link";
import type { BrowseResult } from "@/lib/data";
import { ListingCard } from "./ListingCard";

/* the grid of cards and "load more" */
export function Results({ result, viewer, saved, moreHref }: { result: BrowseResult; viewer: string | null; saved: Set<string>; moreHref: string }) {
  const { items, total, activeFilters } = result;
  return (
    <>
      {items.length ? (
        <div className="grid shop-grid">
          {items.map((l) => (
            // your own listings don't get "make offer" or the cart
            <ListingCard key={l.id} listing={l} actions={l.sellerNetid === viewer ? null : { saved: saved.has(l.id), signedIn: !!viewer }} />
          ))}
        </div>
      ) : (
        <div className="empty">{activeFilters ? "Nothing matches those filters. Try clearing one." : "Nothing listed here yet."}</div>
      )}
      {total > items.length ? (
        <Link className="more-btn" href={moreHref} scroll={false}>
          load more
        </Link>
      ) : items.length ? (
        <p className="sub end-note">that&rsquo;s everything.</p>
      ) : null}
      <div style={{ height: 70 }} />
    </>
  );
}

/* the same URL with ?n= raised by one page */
export function moreHref(path: string, q: Record<string, string | string[] | undefined>, shown: number, page: number) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (k === "n" || v === undefined) continue;
    (Array.isArray(v) ? v : [v]).forEach((x) => p.append(k, x));
  }
  p.set("n", String(shown + page));
  return `${path}?${p}`;
}
