"use client";
/* The seller page's little "filter" dropdown; its pick lives in the URL (?show=). */
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "../_components/Icon";

export function ShelfFilter({ options, value }: { options: [string, string][]; value: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  return (
    <label className="shelf-filter">
      <span className="sort-now">{options.find(([v]) => v === value)?.[1] ?? "Filter"}</span>
      <select
        aria-label="filter"
        value={value}
        onChange={(e) => {
          const p = new URLSearchParams(params);
          if (e.target.value === "all") p.delete("show");
          else p.set("show", e.target.value);
          router.replace(`${path}${p.size ? `?${p}` : ""}`, { scroll: false });
        }}
      >
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      <Icon name="down" />
    </label>
  );
}
