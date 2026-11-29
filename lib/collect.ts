import { CATEGORIES, matchesCategory } from "./categories";
import { brandFrom, clean, parsePage, safeUrl, sameSite, uniqueByUrl, type Source } from "./parse";
import type { Offer, Snapshot, SourceResult } from "./types";

// Jumia is left out: its terms ban automated collection without written consent.
export const SOURCES: Source[] = [
  { name: "Melcom", url: "https://melcom.com/", country: "Ghana" },
  { name: "Mehia", url: "https://mehia.com.gh/", country: "Ghana" },
  { name: "Baahe", url: "https://baahe.org/", country: "Ghana" },
  { name: "Electromart", url: "https://www.electromart.com.gh/", country: "Ghana" },
  { name: "MaxMart", url: "https://maxmartonline.com/", country: "Ghana" },
  { name: "Palace Superstores", url: "https://palacesuperstores.com/", country: "Ghana" },
  { name: "UNA Agencies", url: "https://www.unaagencies.com/", country: "Ghana" },
  { name: "WiredWorld", url: "https://www.wiredworldgh.com/", country: "Ghana" },
  { name: "Intact Ghana", url: "https://www.intactghana.com/", country: "Ghana" },
  { name: "Shopbeta", url: "https://shopbeta.com.gh/", country: "Ghana" },
  { name: "Shopwice", url: "https://shopwice.com/", country: "Ghana" },
  { name: "Mekades", url: "https://mekadesgh.com/", country: "Ghana" }
];

const AGENT = "Mozilla/5.0 (compatible; PromoFinder/1.0)";

export type Problems = Set<string>;

// Plain words for why a request failed, shown in the collection status.
export function reason(status: number): string {
  if (status === 401 || status === 403) return "store refused the request (" + status + ")";
  if (status === 429) return "too many requests (429)";
  if (status === 404) return "page not found (404)";
  return "store error (" + status + ")";
}

// Returns null on failure and records why.
async function get(url: string | URL, accept: string, kind: string, problems: Problems): Promise<Response | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": AGENT, Accept: accept }, signal: AbortSignal.timeout(8000), cache: "no-store"
    });
    if (!response.ok) { problems.add(reason(response.status)); return null; }
    return (response.headers.get("content-type") || "").includes(kind) ? response : null;
  } catch (error) {
    problems.add(error instanceof Error && error.name === "TimeoutError" ? "timed out" : "could not connect");
    return null;
  }
}

// If a store refuses or limits us, stop asking. We do not try to get around it.
const refused = (problems: Problems) => [...problems].some(p => p.includes("(401)") || p.includes("(403)") || p.includes("(429)"));

type WooProduct = {
  name?: string; permalink?: string; brands?: { name?: string }[]; images?: { src?: string }[];
  prices?: { price?: string; regular_price?: string; currency_code?: string; currency_minor_unit?: number };
};

async function fetchWooCommerce(source: Source, subcategory: string, checkedAt: string, problems: Problems) {
  let reached = false;
  const lists = await Promise.all(CATEGORIES[subcategory].slice(0, 3).map(async keyword => {
    const api = new URL("/wp-json/wc/store/v1/products", source.url);
    api.search = new URLSearchParams({ search: keyword, on_sale: "true", per_page: "50" }).toString();
    // Most stores are not WooCommerce, so a failure here is not reported.
    const response = await get(api, "application/json", "json", new Set());
    if (!response) return [];
    reached = true;
    const rows = await response.json().catch(() => []) as WooProduct[];
    if (!Array.isArray(rows)) return [];
    return rows.flatMap((product): Offer[] => {
      const name = clean(product.name);
      const unit = Number(product.prices?.currency_minor_unit ?? 2);
      const divisor = 10 ** (Number.isInteger(unit) && unit >= 0 && unit <= 4 ? unit : 2);
      const now = Number(product.prices?.price) / divisor;
      const old = Number(product.prices?.regular_price) / divisor;
      const currency = clean(product.prices?.currency_code).toUpperCase();
      const url = safeUrl(product.permalink, source.url);
      if (!url || !matchesCategory(name, subcategory) || !(now > 0) || !(old > now) || !/^[A-Z]{3}$/.test(currency)) return [];
      return [{
        id: source.name + "|" + url, name, brand: clean(product.brands?.[0]?.name) || brandFrom(name),
        merchant: source.name, country: source.country, oldPrice: old, newPrice: now, currency,
        discount: Math.round((1 - now / old) * 100), image: safeUrl(product.images?.[0]?.src, source.url),
        url, checkedAt, sourceStatus: "Public WooCommerce Store API"
      }];
    });
  }));
  return { offers: lists.flat(), reached };
}

async function collectSource(source: Source, subcategory: string, checkedAt: string) {
  const pages = [new URL(source.url)];
  for (const keyword of CATEGORIES[subcategory].slice(0, 2)) {
    const paths: [string, Record<string, string>][] = [
      ["/", { s: keyword, post_type: "product" }],
      ["/search", { q: keyword, type: "product" }]
    ];
    for (const [path, params] of paths) {
      const url = new URL(path, source.url);
      url.search = new URLSearchParams(params).toString();
      pages.push(url);
    }
  }
  const problems: Problems = new Set();
  const started = Date.now();
  let reached = false;
  const read = async (url: URL) => {
    const response = await get(url, "text/html,application/xhtml+xml", "html", problems);
    if (!response) return [];
    reached = true;
    const html = await response.text().catch(() => "");
    return parsePage(html.slice(0, 2_000_000), source, subcategory, checkedAt);
  };
  // Home page first, then two pages at a time, within a time budget.
  const results: Offer[][] = [await read(pages[0])];
  for (let i = 1; i < pages.length && !refused(problems) && Date.now() - started < 20_000; i += 2) {
    results.push(...await Promise.all(pages.slice(i, i + 2).map(read)));
  }
  const feed = refused(problems) ? { offers: [] as Offer[], reached: false }
    : await fetchWooCommerce(source, subcategory, checkedAt, problems);
  const offers = uniqueByUrl([...feed.offers, ...results.flat()]);
  const status: SourceResult["status"] = offers.length ? "collected"
    : reached || feed.reached ? "no_matching_public_promotions" : "blocked_or_unavailable";
  const detail = status === "blocked_or_unavailable" ? [...problems].join(", ") || "no readable page"
    : status === "no_matching_public_promotions" ? "page opened, but no sale prices for this type could be read" : undefined;
  return { source: source.name, status, count: offers.length, offers, detail };
}

export async function collectCategory(subcategory: string, disabled: string[] = []): Promise<Snapshot> {
  const checkedAt = new Date().toISOString();
  const results = await Promise.all(SOURCES.filter(s => !disabled.includes(s.name))
    .map(source => collectSource(source, subcategory, checkedAt).catch(() =>
      ({ source: source.name, status: "blocked_or_unavailable" as const, count: 0, offers: [] as Offer[], detail: "unexpected error" }))));
  return {
    checkedAt,
    offers: results.flatMap((r, i) => r.offers.filter(o => sameSite(o.url, SOURCES.filter(s => !disabled.includes(s.name))[i].url))),
    sources: results.map(({ source, status, count, detail }): SourceResult => ({ source, status, count, detail }))
  };
}
