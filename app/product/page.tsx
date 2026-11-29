import Link from "next/link";
import { notFound } from "next/navigation";
import ShelfButtons from "@/components/ShelfButtons";
import { buildCatalogue } from "@/lib/catalogue";
import { money, when } from "@/lib/format";
import { catalogueHref, isType, productHref } from "@/lib/nav";
import { getOffers } from "@/lib/server/offers";
import { toItem } from "@/lib/useShelfItem";

export const maxDuration = 60;

type Params = Promise<{ type?: string | string[]; key?: string | string[] }>;

export default async function ProductPage({ searchParams }: { searchParams: Params }) {
  const { type, key } = await searchParams;
  if (!isType(type) || typeof key !== "string") notFound();
  const catalogue = buildCatalogue((await getOffers(type)).offers);
  const p = catalogue.find(x => x.key === key);
  if (!p) return <section className="wrap browse"><div className="empty"><h3>This offer is no longer listed</h3><p><Link href={catalogueHref(type)}>See current {type.toLowerCase()}</Link></p></div></section>;
  const versions = catalogue.filter(v => v.key !== p.key && p.brand !== "Unspecified" && v.brand === p.brand);
  return <section className="wrap browse">
    <p className="muted"><Link href={catalogueHref(type)}>← Back to {type.toLowerCase()}</Link></p>
    <div className="detailGrid">
      <div className="product"><div className="productVisual tall">{p.image ? <img src={p.image} alt={p.name} referrerPolicy="no-referrer" /> : <span className="productIcon">▣</span>}</div></div>
      <div>
        <div className="productMeta">{[p.brand, ...p.specs].join(" · ")}</div>
        <h2>{p.name}</h2>
        <div className="priceRow"><strong>{p.stores > 1 ? "From " : ""}{money(p.lowest, p.currency)}</strong></div>
        <ShelfButtons item={toItem(type, p)} />
        <section className="sourceList"><h3>Prices by store</h3>{p.offers.map((o, i) => <div className="sourceRow" key={o.id}>
          <span>{o.merchant}: <b>{money(o.newPrice, o.currency)}</b>{i === 0 && p.offers.length > 1 && <span className="discount">Cheapest</span>}<br /><small className="muted">Seen {when(o.checkedAt)}</small></span>
          <a href={o.url} target="_blank" rel="noopener noreferrer">Go to store ↗</a></div>)}</section>
        {versions.length > 0 && <section className="sourceList"><h3>Other {p.brand} versions</h3>{versions.slice(0, 8).map(v => <div className="sourceRow" key={v.key}><Link href={productHref(type, v.key)}>{v.name}</Link><span>{money(v.lowest, v.currency)}</span></div>)}</section>}
      </div>
    </div>
  </section>;
}
