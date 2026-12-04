"use client";
/* Add to / remove from the shopping cart. Updates at once and quietly rolls back if
   the server says no. Signed-out visitors go to sign in, then back here. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { setSavedAction } from "../actions";
import { Icon } from "./Icon";

export function SaveButton({
  listingId,
  saved: initial,
  signedIn,
  variant = "icon",
}: {
  listingId: string;
  saved: boolean;
  signedIn: boolean;
  variant?: "icon" | "wide" | "remove"; // remove: the cart page's "Remove" / "Undo"
}) {
  const [saved, setSaved] = useState(initial);
  const [, start] = useTransition();
  const path = usePathname();
  const label = saved ? "Remove from cart" : "Add to cart";
  const cls = `save-btn ${variant} ${saved ? "on" : ""}`;

  if (!signedIn) {
    return (
      <Link className={cls} href={`/login?next=${encodeURIComponent(path)}`} aria-label={label} title={label}>
        <Icon name="cart" />
        {variant === "wide" && <span>{label}</span>}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={() => {
        const next = !saved;
        setSaved(next);
        start(async () => {
          const r = await setSavedAction(listingId, next).catch(() => null);
          if (!r || "signIn" in r) setSaved(!next);
          else setSaved(r.saved);
        });
      }}
    >
      {variant === "remove" ? (
        <span>{saved ? "Remove" : "Undo"}</span>
      ) : (
        <>
          <Icon name="cart" />
          {variant === "wide" && <span>{saved ? "In your cart" : "Add to cart"}</span>}
        </>
      )}
    </button>
  );
}
