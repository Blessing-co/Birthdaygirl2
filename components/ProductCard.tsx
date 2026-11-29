import Link from "next/link";
import type { Product } from "@/lib/catalogue";
import { money } from "@/lib/format";
import { productHref } from "@/lib/nav";
import { toItem } from "@/lib/useShelfItem";
import ShelfButtons from "./ShelfButtons";

export default function ProductCard({ type, product: p }: { type: string; product: Product }) {
  const best = p.offers[0];
  return <article className="product">
    <div className="productVisual">{p.image ? <img src={p.image} alt={p.name} referrerPolicy="no-referrer" loading="lazy" /> : <span className="productIcon">▣</span>}</div>
    <div className="productBody">
      <div className="productMeta">{[p.brand, ...p.specs].join(" · ")}</div>
      <h3><Link href={productHref(type, p.key)}>{p.name}</Link></h3>
      <div className="priceRow"><strong>{p.stores > 1 ? "From " : ""}{money(p.lowest, p.currency)}</strong>{best.oldPrice && <del>{money(best.oldPrice, p.currency)}</del>}{best.discount !== null && <span className="discount">{best.discount}% off</span>}</div>
      <div className="seller">{p.stores > 1 ? p.stores + " stores, cheapest at " : "Seller: "}<b>{best.merchant}</b></div>
      <ShelfButtons item={toItem(type, p)} />
      <a className="dealButton" href={best.url} target="_blank" rel="noopener noreferrer">Buy at {best.merchant} ↗</a>
      <p className="disclaimer">Confirm price and availability with the seller.</p>
    </div>
  </article>;
}
