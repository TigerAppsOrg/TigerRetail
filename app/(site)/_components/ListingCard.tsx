import Link from "next/link";
import { SaveButton } from "./SaveButton";

export interface CardListing {
  id: string;
  title: string;
  priceCents: number;
  size: string;
  brand: string;
  condition?: string;
  photoUrls: string[];
  status: string;
}

/* short sizes, as the design writes them ("XS - Unworn, with tags") */
const SHORT: Record<string, string> = { "x-small": "XS", small: "S", medium: "M", large: "L", "x-large": "XL", "xx-large": "XXL" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function cardDetail(l: Pick<CardListing, "size" | "condition">): string {
  const size = l.size && l.size !== "n/a" && l.size !== "one size" ? (SHORT[l.size] ?? l.size) : "";
  const cond = l.condition && l.condition !== "not stated" ? l.condition : "";
  if (size && cond) return `${size} - ${cap(cond)}`;
  if (cond) return /condition|new|worn|wears|loved/.test(cond) ? cap(cond) : `${cap(cond)} condition`;
  return size;
}

/* dollars as the tag shows them, always with cents: 5.00, 100.00, 12.50
   (feedback round: "2 significant digits at the end", like a store tag) */
export const tagAmount = (cents: number) => (cents / 100).toFixed(2);

/* The yellow ticket: a small $ and the amount in the price font. */
export function PriceTag({ cents, size = "md" }: { cents: number; size?: "md" | "lg" }) {
  return (
    <span className={`ptag ${size}`} aria-label={`$${tagAmount(cents)}`}>
      <small aria-hidden="true">$</small>
      <span aria-hidden="true">{tagAmount(cents)}</span>
    </span>
  );
}

/* The dePAWp card: the photo on a warm grey tile, then the name in blue,
   a grey detail line (size - condition), and the price tag on the right.
   With `actions`, hovering outlines the card in blue and swaps the name and
   price for MAKE OFFER and the cart; the photo stays as it is (the feedback
   wanted to keep seeing the item, not a solid orange card). The whole card
   is one link; the buttons sit above it. */
export function ListingCard({
  listing: l,
  badge,
  actions,
  corner,
}: {
  listing: CardListing;
  badge?: string;
  actions?: { saved: boolean; signedIn: boolean } | null;
  corner?: React.ReactNode; // e.g. the seller's edit pencil
}) {
  const detail = cardDetail(l);
  const href = `/listings/${l.id}`;
  const hover = actions && l.status !== "sold";
  return (
    <div className={`card ${hover ? "has-hover" : ""}`}>
      <Link className="card-link" href={href} aria-label={`${l.title}, $${tagAmount(l.priceCents)}`} />
      <div className="ph">
        {/* eslint-disable-next-line @next/next/no-img-element -- photos are already downscaled on upload; see SellFlow */}
        <img src={l.photoUrls[0]} alt="" loading="lazy" />
        {l.status === "sold" && <span className="ph-badge chip chip-sold">Sold</span>}
        {badge && l.status !== "sold" && <span className="ph-badge chip">{badge}</span>}
        {corner && <span className="ph-corner">{corner}</span>}
      </div>
      {/* on the card, not inside the photo box, so nothing clips the buttons */}
      {hover && (
        <div className="card-hover">
          <Link className="hover-offer" href={`${href}?offer=1`}>
            make offer
          </Link>
          <SaveButton listingId={l.id} saved={actions.saved} signedIn={actions.signedIn} />
        </div>
      )}
      <div className="card-text" aria-hidden="true">
        <div className="card-words">
          <b className="card-title">{l.title}</b>
          {detail && <span className="card-meta">{detail}</span>}
        </div>
        <PriceTag cents={l.priceCents} />
      </div>
    </div>
  );
}
