import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { listingsBySeller, offersReceived, pendingOfferCounts } from "@/lib/data";
import { formatCents, formatPhone, personLabel } from "@/lib/rules";
import { Avatar } from "../_components/Avatar";
import { Icon } from "../_components/Icon";
import { ListingCard } from "../_components/ListingCard";
import { SellerPrefs } from "./SellerPrefs";
import { ShelfFilter } from "./ShelfFilter";

/* My shop (the seller page, from the design): who you are, your seller
   preferences, then ALL LISTINGS | ALL OFFERS: your own items with their
   offer counts, or the offers other people have made on them. (The offers
   you've made on other people's things live in the shopping cart, under My offers.) */
export default function MePage({ searchParams }: PageProps<"/me">) {
  return (
    <div className="wf">
      <div className="wrap" style={{ paddingTop: 28 }}>
        <Suspense fallback={<p className="sub">Loading…</p>}>
          <Me searchParams={searchParams} />
        </Suspense>
        <div style={{ height: 70 }} />
      </div>
    </div>
  );
}

const LISTING_FILTERS: [string, string][] = [
  ["all", "All listings"],
  ["active", "Available"],
  ["offers", "With offers"],
  ["sold", "Sold"],
];
const OFFER_FILTERS: [string, string][] = [
  ["all", "All offers"],
  ["pending", "Pending"],
  ["accepted", "Accepted"],
  ["declined", "Declined"],
];

async function Me({ searchParams }: { searchParams: PageProps<"/me">["searchParams"] }) {
  const q = await searchParams;
  const tab = q.tab === "offers" ? "offers" : "listings";
  const show = typeof q.show === "string" ? q.show : "all";
  const user = await requireUser("/me");
  const [listings, offers] = await Promise.all([listingsBySeller(user.netid), offersReceived(user.netid)]);
  const counts = await pendingOfferCounts(listings.map((l) => l.id));
  const filters = tab === "listings" ? LISTING_FILTERS : OFFER_FILTERS;
  const pick = filters.some(([v]) => v === show) ? show : "all";

  const shownListings = listings.filter((l) =>
    pick === "active" ? l.status === "active" : pick === "sold" ? l.status === "sold" : pick === "offers" ? (counts.get(l.id) ?? 0) > 0 : l.status !== "review",
  );
  const shownOffers = offers.filter((o) => pick === "all" || o.status === pick);

  return (
    <>
      <div className="seller-top">
        <section className="seller-id">
          <Avatar person={user} size={128} />
          <div>
            <h1 className="seller-name">{personLabel(user)}</h1>
            <p className="seller-mail">{user.email}</p>
            <div className="seller-links">
              <Link href="/profile">Edit profile</Link>
              <form action="/api/auth/logout" method="post">
                <button type="submit">Log out</button>
              </form>
            </div>
          </div>
        </section>
        <section className="seller-box">
          <h2 className="box-title">Seller preferences</h2>
          <SellerPrefs
            defaults={{
              phone: user.phone ? formatPhone(user.phone) : "",
              payments: user.payments,
              building: user.building ?? "",
              roomDirections: user.roomDirections ?? "",
            }}
            showPhone={user.showPhone}
            showBuilding={user.showBuilding}
          />
        </section>
      </div>

      <section className="seller-box shelf">
        <div className="shelf-head">
          <nav className="shelf-tabs" aria-label="show">
            <Link className={tab === "listings" ? "on" : ""} href="/me" aria-current={tab === "listings" ? "page" : undefined}>
              All listings
            </Link>
            <span aria-hidden="true">|</span>
            <Link className={tab === "offers" ? "on" : ""} href="/me?tab=offers" aria-current={tab === "offers" ? "page" : undefined}>
              All offers
            </Link>
          </nav>
          <ShelfFilter options={filters} value={pick} />
        </div>

        {tab === "listings" ? (
          shownListings.length || pick === "all" ? (
            <div className="grid">
              {/* same as the nav's SELL button */}
              <Link className="card create-card" href="/sell">
                <span className="ph create-ph" aria-hidden="true">
                  <Icon name="plus" />
                </span>
                <span className="card-text">
                  <b className="card-title">Create listing</b>
                </span>
              </Link>
              {shownListings.map((l) => {
                const n = counts.get(l.id) ?? 0;
                return (
                  <div key={l.id} className="shelf-item">
                    <ListingCard
                      listing={l}
                      corner={
                        l.status === "active" ? (
                          <Link className="edit-pencil" href={`/listings/${l.id}/edit`} aria-label={`Edit ${l.title}`} title="Edit listing">
                            <Icon name="pencil" />
                          </Link>
                        ) : undefined
                      }
                    />
                    {n > 0 && (
                      <Link className="offer-flag" href={`/listings/${l.id}#offers`}>
                        <Icon name="alert" />
                        {n} offer{n === 1 ? "" : "s"}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty">
              {listings.length ? "Nothing matches that filter." : "Nothing listed yet."} <Link href="/sell">Sell something</Link>
            </div>
          )
        ) : shownOffers.length ? (
          <div className="grid">
            {shownOffers.map((o) => (
              <div key={o.id} className="shelf-item">
                <ListingCard listing={o.listing} />
                <span className={`offer-state ${o.status}`}>
                  <span className="keep-case">{personLabel(o.buyer)}</span> offered {formatCents(o.amountCents)} · {o.status}
                </span>
                {o.status === "pending" && o.listing.status === "active" && (
                  <Link className="offer-flag" href={`/listings/${o.listingId}#offers`}>
                    Accept or decline
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            {offers.length ? "Nothing matches that filter." : "No offers on your listings yet."}
          </div>
        )}
      </section>
    </>
  );
}
