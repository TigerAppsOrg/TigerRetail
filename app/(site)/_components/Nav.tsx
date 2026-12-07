"use client";
/* The dePAWp nav (feedback round: everything bigger, search on its own row):
     dePAWp   ALL CLOTHES DORM SCHOOL OTHER        messages•  SELL  [store (AS) ▾]
     [ search everything: try "blue sweater"                              SEARCH ]
   The categories are the shop groups (lib/shopGroups). The store button is
   the one place for your account: my shop, my cart, account settings, sign
   out (it used to be three icons plus the initials menu). Unread messages
   get a red dot and count. On phones the categories wrap under the logo. */
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SHOP_GROUPS, groupFor, groupHref } from "@/lib/shopGroups";
import { unreadCountAction } from "../actions";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";

export type NavPerson = { netid: string; displayName: string | null; avatarUrl: string | null };

export function Nav({ me, unread: initialUnread = 0 }: { me: NavPerson | null; unread?: number }) {
  const path = usePathname();
  const params = useSearchParams();
  // one category at a time
  const active = path === "/browse" && !params.get("q") ? groupFor(params.get("cat")).id : null;
  const isOn = (id: string) => active === id;
  const [scrolled, setScrolled] = useState(false);
  const [unread, setUnread] = useState(initialUnread);

  // the layout (and so this nav) doesn't re-render on client navigation, so
  // the unread count refreshes itself: on every page change and every 20s
  const netid = me?.netid ?? null;
  useEffect(() => {
    if (!netid) return;
    let stopped = false;
    const check = () => unreadCountAction().then((n) => !stopped && setUnread(n), () => {});
    check();
    const t = setInterval(() => !document.hidden && check(), 20_000);
    window.addEventListener("tr:unread-changed", check); // an open conversation just marked messages read
    return () => {
      stopped = true;
      clearInterval(t);
      window.removeEventListener("tr:unread-changed", check);
    };
    // depend on the netid, not the `me` object: the server sends a fresh object
    // with every render, and re-running on that made this check loop forever
  }, [netid, path]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-in">
        <Link className="wordmark nav-logo" href="/browse" aria-label="dePAWp home">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed logo */}
          <img src="/brand/depawp-logo.png" alt="dePAWp by tigerapps" width={927} height={199} />
        </Link>
        <nav className="nav-cats" aria-label="categories">
          {SHOP_GROUPS.map((g) => (
            <Link
              key={g.id}
              className={`cat-btn ${isOn(g.id) ? "active" : ""}`}
              href={groupHref(g.id)}
              aria-current={isOn(g.id) ? "page" : undefined}
            >
              {g.label}
            </Link>
          ))}
        </nav>
        <div className="nav-right">
          <Link
            className={`nav-ico ${path.startsWith("/messages") ? "active" : ""}`}
            href="/messages"
            aria-label={unread > 0 ? `messages, ${unread} unread` : "messages"}
            title="messages"
          >
            <Icon name="bubble" />
            {unread > 0 && (
              <i className="unread-dot" aria-hidden="true">
                {unread > 9 ? "9+" : unread}
              </i>
            )}
          </Link>
          <Link className={`pill-sell ${path.startsWith("/sell") ? "active" : ""}`} href="/sell">
            sell
          </Link>
          {me ? (
            <ShopMenu me={me} active={path === "/me" || path === "/cart" || path === "/profile"} />
          ) : (
            <Link className="nav-signin" href="/login">
              sign in
            </Link>
          )}
        </div>
      </div>
      <div className="searchrow">
        <form className="navsearch" role="search" action="/browse">
          <Icon name="search" />
          <input
            type="search"
            name="q"
            key={path === "/browse" ? (params.get("q") ?? "") : ""}
            defaultValue={path === "/browse" ? (params.get("q") ?? "") : ""}
            placeholder='search everything: try "blue sweater"'
            aria-label="search listings"
          />
          <button className="navsearch-go">search</button>
        </form>
      </div>
    </header>
  );
}

/* the store button: everything that's yours, in one menu */
function ShopMenu({ me, active }: { me: NavPerson; active: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div className="me-menu" ref={ref}>
      <button className={`shop-btn ${active ? "active" : ""}`} aria-haspopup="menu" aria-expanded={open} aria-label="my shop and account" onClick={() => setOpen(!open)}>
        <Icon name="store" />
        <Avatar person={me} size={30} />
        <Icon name="down" />
      </button>
      {open && (
        <div className="me-panel" role="menu">
          <Link role="menuitem" href="/me" onClick={() => setOpen(false)}>
            <Icon name="store" /> my shop <small>what I&rsquo;m selling</small>
          </Link>
          <Link role="menuitem" href="/cart" onClick={() => setOpen(false)}>
            <Icon name="cart" /> my cart <small>what I&rsquo;m buying</small>
          </Link>
          <Link role="menuitem" href="/profile" onClick={() => setOpen(false)}>
            <Icon name="pencil" /> account settings
          </Link>
          <form action="/api/auth/logout" method="post">
            <button role="menuitem" type="submit">
              sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
