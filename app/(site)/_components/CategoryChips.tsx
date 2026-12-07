"use client";
/* The group's categories as one row of chips over the grid:
     TOPS  BOTTOMS  DRESSES  OUTERWEAR …
   (They used to be checkboxes in the sidebar; the feedback round moved them
   out so the sidebar is only filters.) Pick any; ?type= in the URL. */
import { useMemo } from "react";
import { useUrlSelection } from "./useUrlSelection";

const KEYS = ["type"];

export function CategoryChips({ categories, picked }: { categories: string[]; picked: string[] }) {
  const fromServer = useMemo(() => ({ type: picked }), [picked]);
  const { selection, toggle, clear } = useUrlSelection(KEYS, fromServer);
  const sel = selection.type ?? [];
  if (!categories.length) return null;
  return (
    <div className="cat-chips" role="group" aria-label="category (pick any)">
      <button className={`cat-chip ${sel.length === 0 ? "on" : ""}`} aria-pressed={sel.length === 0} onClick={() => clear(KEYS)}>
        everything
      </button>
      {categories.map((c) => {
        const on = sel.includes(c);
        return (
          <button key={c} className={`cat-chip ${on ? "on" : ""}`} aria-pressed={on} onClick={() => toggle("type", c)}>
            {c}
          </button>
        );
      })}
    </div>
  );
}
