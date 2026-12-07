"use client";
/* The browse layout: sidebar on the left, results on the right. The sidebar
   can be hidden (HIDE FILTERS in the toolbar) to give the grid the whole
   width; the choice is remembered on this device. */
import { createContext, useContext, useSyncExternalStore } from "react";

const KEY = "tr:hide-filters";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
const read = () => localStorage.getItem(KEY) === "1";
const write = (hidden: boolean) => {
  localStorage.setItem(KEY, hidden ? "1" : "0");
  listeners.forEach((fn) => fn());
};

const SideCtx = createContext<{ hidden: boolean; toggle: () => void }>({ hidden: false, toggle: () => {} });
export const useSidebarToggle = () => useContext(SideCtx);

export function ShopFrame({ side, children }: { side: React.ReactNode; children: React.ReactNode }) {
  const hidden = useSyncExternalStore(subscribe, read, () => false);
  return (
    <SideCtx.Provider value={{ hidden, toggle: () => write(!hidden) }}>
      <div className={`shop ${hidden ? "side-hidden" : ""}`}>
        <aside className="shop-side" hidden={hidden}>
          {side}
        </aside>
        <main className="shop-main">{children}</main>
      </div>
    </SideCtx.Provider>
  );
}
