"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { industrySlug, themeFor } from "@/lib/shared";

type Row = [slug: string, name: string, industry: string, tagline: string, extra: string];

const iconColor = (c: string) => (c === "#8DC63F" ? "#3E7A12" : c);

/** Home "Shop by industry": a compact A-Z industry directory plus a live search over every component. */
export default function IndustryFinder({ industries, counts, total }: { industries: string[]; counts: Record<string, number>; total: number }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const loading = useRef(false);
  const load = () => {
    if (rows || loading.current) return;
    loading.current = true;
    fetch("/search-index.json").then((r) => r.json())
      .then((list: Row[]) => setRows(list.map((r) => [r[0], r[1], r[2], r[3], `${r[1]} ${r[2]} ${r[3]} ${r[4]}`.toLowerCase()]))).catch(() => { loading.current = false; });
  };

  const s = q.trim().toLowerCase();
  const words = s.split(/\s+/).filter(Boolean);
  const inds = s ? industries.filter((i) => words.every((w) => i.toLowerCase().includes(w))) : industries;
  const hits = useMemo(() => {
    if (!s || !rows) return [];
    const list = rows.filter((r) => words.every((w) => r[4].includes(w)));
    // Names that match come first.
    return list.sort((a, b) => Number(b[1].toLowerCase().includes(s)) - Number(a[1].toLowerCase().includes(s)) || a[1].localeCompare(b[1]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, rows]);
  const shown = hits.slice(0, 9);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">Shop by industry</h2>
          <p className="mt-2 text-ink-soft">{industries.length} industries · {total.toLocaleString("en")} components</p>
        </div>
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (s) window.location.href = `/components?q=${encodeURIComponent(q.trim())}`; }}
          className="relative w-full sm:max-w-md">
          <Icon name="search" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={(e) => { setQ(e.target.value); load(); }} onFocus={load} type="search"
            aria-label="Search all components and industries" placeholder={`Search all ${total.toLocaleString("en")} components`}
            className="w-full rounded-2xl border border-line bg-white py-3.5 pl-12 pr-4 text-base text-ink placeholder:text-ink-faint focus:border-tile-blue focus:outline-none focus:ring-4 focus:ring-brand-blue/10" />
        </form>
      </div>

      {s && (
        <div className="mt-7">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-ink-faint">Components</p>
            {rows && hits.length > 0 && (
              <Link href={`/components?q=${encodeURIComponent(q.trim())}`} className="text-sm font-semibold text-tile-blue hover:underline">
                See all {hits.length.toLocaleString("en")} results
              </Link>
            )}
          </div>
          {!rows ? (
            <p className="rounded-2xl border border-line bg-paper px-5 py-6 text-sm text-ink-soft">Searching…</p>
          ) : shown.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line px-5 py-6 text-sm text-ink-soft">No components match “{q.trim()}”. Try another word, or <Link href="/custom" className="font-semibold text-tile-blue hover:underline">ask us to build it</Link>.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(([slug, name, industry, tagline]) => (
                <li key={slug}>
                  <Link href={`/components/${slug}`} className="flex h-full flex-col rounded-xl border border-line bg-white px-4 py-3 transition-colors hover:border-ink">
                    <span className="font-bold leading-snug text-ink">{name}</span>
                    <span className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{tagline}</span>
                    <span className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-faint"><i className="h-2 w-2 rounded-full" style={{ background: themeFor(industry).color }} />{industry}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {inds.length > 0 && <p className="mb-3 mt-8 text-sm font-bold uppercase tracking-[0.12em] text-ink-faint">Industries</p>}
        </div>
      )}

      {inds.length > 0 && (
        <ul className={`${s ? "" : "mt-7"} grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3`}>
          {inds.map((ind, k) => {
            const t = themeFor(ind);
            return (
              // On phones the list starts with the first 12; the rest open with "Show all".
              <li key={ind} className={`border-b border-line ${!s && !all && k >= 12 ? "hidden sm:block" : ""}`}>
                <Link href={`/components?industry=${industrySlug(ind)}`} className="group flex items-center gap-3 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: t.soft, color: iconColor(t.color) }}><Icon name={t.icon} className="h-[18px] w-[18px]" /></span>
                  <span className="min-w-0 flex-1 truncate font-semibold text-ink group-hover:underline">{ind}</span>
                  <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-soft">{counts[ind]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {!s && !all && inds.length > 12 && (
        <button onClick={() => setAll(true)} className="mt-4 w-full rounded-xl border border-line bg-white py-3 text-sm font-semibold text-ink sm:hidden">
          Show all {inds.length} industries
        </button>
      )}
    </div>
  );
}
