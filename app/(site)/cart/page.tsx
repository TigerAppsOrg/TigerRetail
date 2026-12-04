import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { offersByBuyer, savedListings } from "@/lib/data";
import { formatCents } from "@/lib/rules";
import { ListingCard } from "../_components/ListingCard";
import { SaveButton } from "../_components/SaveButton";

/* My shopping cart: what you want to buy, all on one page. MY OFFERS (top) is the
   offers you've made on other people's things and where each one stands;
   SAVED (below) is the listings you saved with the cart button on a card's
   hover or on the listing page. */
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
  const pending = offers.filter((o) => o.status === "pending").length;

  return (
    <>
      <section className="seller-box shelf" aria-labelledby="my-offers">
        <div className="shelf-head">
          <h2 className="box-title" id="my-offers">
            My offers
          </h2>
          <span className="shop-count">{offers.length ? `${pending} waiting on the seller` : ""}</span>
        </div>
        {offers.length ? (
          <div className="grid">
            {offers.map((o) => (
              <div key={o.id} className="shelf-item">
                <ListingCard listing={o.listing} />
                <span className={`offer-state ${o.status}`}>
                  You offered {formatCents(o.amountCents)} · {o.status === "pending" ? "waiting on the seller" : o.status}
                </span>
                {o.status === "accepted" && (
                  <Link className="offer-flag" href={`/listings/${o.listingId}`}>
                    See pickup details
                  </Link>
                )}
              </div>
            ))}
          </div>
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
