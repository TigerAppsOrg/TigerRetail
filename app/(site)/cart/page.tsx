import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { offersByBuyer, savedListings } from "@/lib/data";
import { formatCents } from "@/lib/rules";
import { ListingCard } from "../_components/ListingCard";
import { SaveButton } from "../_components/SaveButton";

/* My shopping cart: what you want to buy, all on one page. WHAT I'M BUYING
   (top; it was "My offers", which read as offers on your own things) is the
   offers you've made on other people's things, split by where each stands:
   accepted ones first, since those need you to set up a pickup. SAVED
   (below) is the listings you saved with the cart button on a card's hover
   or on the listing page. */
export default function CartPage() {
  return (
    <div className="wf">
      <div className="wrap" style={{ paddingTop: 28 }}>
        <Suspense fallback={<p className="sub">Loading…</p>}>
          <Cart />
        </Suspense>
        <div style={{ height: 70 }} />
      </div>
    </div>
  );
}

async function Cart() {
  const user = await requireUser("/cart");
  const [items, offers] = await Promise.all([savedListings(user.netid), offersByBuyer(user.netid)]);
  const live = items.filter((l) => l.status === "active").length;
  const accepted = offers.filter((o) => o.status === "accepted");
  const pending = offers.filter((o) => o.status === "pending");
  const declined = offers.filter((o) => o.status === "declined");

  return (
    <>
      <section className="seller-box shelf" aria-labelledby="buying">
        <div className="shelf-head">
          <h2 className="box-title" id="buying">
            What I&rsquo;m buying
          </h2>
          <span className="shop-count">{offers.length ? `${accepted.length} accepted · ${pending.length} waiting on the seller` : ""}</span>
        </div>
        {offers.length ? (
          <>
            <OfferGroup title="Accepted: set up pickup" note="The seller said yes. Their contact and pickup details are on the listing." offers={accepted} />
            <OfferGroup title="Waiting on the seller" offers={pending} />
            <OfferGroup title="Didn’t work out" offers={declined} />
          </>
        ) : (
          <div className="empty">
            You haven&rsquo;t made any offers yet. Hover over a listing and tap Make offer. <Link href="/browse">Start browsing</Link>
          </div>
        )}
      </section>

      <section className="seller-box shelf cart-saved" aria-labelledby="saved">
        <div className="shelf-head">
          <h2 className="box-title" id="saved">
            Saved
          </h2>
          <span className="shop-count">{items.length ? `${live} available${items.length > live ? ` · ${items.length - live} sold` : ""}` : ""}</span>
        </div>
        {items.length ? (
          <div className="grid cart-grid">
            {items.map((l) => (
              <div key={l.id} className="cart-item">
                <ListingCard listing={l} actions={{ saved: true, signedIn: true }} />
                <SaveButton listingId={l.id} saved signedIn variant="remove" />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            Nothing saved yet. Hover over any listing and tap the cart to save it here. <Link href="/browse">Start browsing</Link>
          </div>
        )}
      </section>
    </>
  );
}

type BuyerOffer = Awaited<ReturnType<typeof offersByBuyer>>[number];

function OfferGroup({ title, note, offers }: { title: string; note?: string; offers: BuyerOffer[] }) {
  if (!offers.length) return null;
  return (
    <div className="buy-group">
      <h3 className="buy-sub">
        {title} <span className="buy-n">{offers.length}</span>
      </h3>
      {note && <p className="sub buy-note">{note}</p>}
      <div className="grid">
        {offers.map((o) => (
          <div key={o.id} className="shelf-item">
            <ListingCard listing={o.listing} />
            <span className={`offer-state ${o.status}`}>
              You offered {formatCents(o.amountCents)}
              {o.status === "pending" ? " · waiting on the seller" : o.status === "declined" ? " · declined" : " · accepted"}
            </span>
            {o.status === "accepted" && (
              <Link className="offer-flag" href={`/listings/${o.listingId}`}>
                See pickup details
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
