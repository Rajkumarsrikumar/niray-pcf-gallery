import { allComponents } from "@/lib/catalog";

export const dynamic = "force-static";

/** A small index of every component for the home page search, fetched only when someone starts typing. */
// Each distinct tag word once, leaving out words the name or tagline already has, to keep the file small.
const extraWords = (c: (typeof allComponents)[number]) => {
  const seen = new Set(`${c.name} ${c.tagline ?? ""}`.toLowerCase().split(/[^a-z0-9]+/));
  const out = new Set<string>();
  for (const w of `${c.category ?? ""} ${c.tags.join(" ")}`.toLowerCase().split(/[^a-z0-9]+/)) if (w.length > 2 && !seen.has(w)) out.add(w);
  return Array.from(out).join(" ");
};

export function GET() {
  const rows = allComponents.map((c) => [
    c.slug,
    c.name,
    c.industry,
    c.tagline ?? "",
    // Extra words to match on; name, industry and tagline are searched as they are.
    extraWords(c),
  ]);
  return Response.json(rows);
}
