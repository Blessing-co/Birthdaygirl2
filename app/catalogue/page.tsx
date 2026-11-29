import Link from "next/link";
import CatalogueView from "@/components/CatalogueView";
import ElsewhereLinks from "@/components/ElsewhereLinks";
import { when } from "@/lib/format";
import { catalogueHref, GROUPS, isType } from "@/lib/nav";
import { getOffers } from "@/lib/server/offers";

export const maxDuration = 60;
export const metadata = { title: "Catalogue | PromoFinder" };

type Params = Promise<{ type?: string | string[]; q?: string | string[] }>;

export default async function Catalogue({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const type = isType(params.type) ? params.type : "Fridges";
  const query = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const group = GROUPS.find(g => g.subs.includes(type))!;
  const data = await getOffers(type);
  return <section className="wrap browse">
    <div className="sectionhead"><h2>Catalogue</h2><span className="muted">Choose a category, then a product type</span></div>
    <div className="categoryGrid">{GROUPS.map(g => <Link key={g.name} className={g === group ? "category active" : "category"} href={catalogueHref(g.subs[0])}>{g.name}</Link>)}</div>
    <div className="chips subhead">{group.subs.map(s => <Link key={s} className={s === type ? "chip selected" : "chip"} href={catalogueHref(s)}>{s}</Link>)}</div>
    <div className="resultsHead"><h2>{type}</h2>{!data.failed && <span className="count">Last checked {when(data.checkedAt)}</span>}</div>
    <CatalogueView key={type + query} type={type} offers={data.offers} query={query} failed={Boolean(data.failed)} />
    <ElsewhereLinks type={type} query={query} />
    {data.sources.length > 0 && <section className="sourceList"><h3>Retailer collection status</h3>{data.sources.map(s => <div className="sourceRow" key={s.source}><span>{s.source}</span><span>{s.status === "collected" ? "Collected " + s.count + " offers" : s.status === "blocked_or_unavailable" ? "Unavailable: " + (s.detail || "no reason recorded") : "No matching promotions: " + (s.detail || "none found")}</span></div>)}</section>}
  </section>;
}
