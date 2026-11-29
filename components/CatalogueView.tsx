"use client";
import { useMemo, useState } from "react";
import { buildCatalogue } from "@/lib/catalogue";
import type { Offer } from "@/lib/types";
import ProductCard from "./ProductCard";

export default function CatalogueView({ type, offers, query: initial, failed }: { type: string; offers: Offer[]; query: string; failed: boolean }) {
  const [query, setQuery] = useState(initial);
  const [brand, setBrand] = useState("");
  const [store, setStore] = useState("");
  const [sort, setSort] = useState("price");
  const catalogue = useMemo(() => buildCatalogue(offers), [offers]);
  const brands = [...new Set(catalogue.map(p => p.brand))].sort();
  const stores = [...new Set(offers.map(o => o.merchant))].sort();
  const shown = catalogue
    .filter(p => (!brand || p.brand === brand) && (!store || p.offers.some(o => o.merchant === store)))
    .filter(p => [p.brand, ...p.offers.flatMap(o => [o.name, o.merchant])].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort === "discount" ? (b.bestDiscount ?? 0) - (a.bestDiscount ?? 0) : sort === "high" ? b.lowest - a.lowest : a.lowest - b.lowest);
  return <>
    <div className="filters">
      <input aria-label="Search this product type" placeholder={"Search in " + type.toLowerCase() + "…"} value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Brand" value={brand} onChange={e => setBrand(e.target.value)}><option value="">All brands</option>{brands.map(b => <option key={b}>{b}</option>)}</select>
      <select aria-label="Store" value={store} onChange={e => setStore(e.target.value)}><option value="">All stores</option>{stores.map(s => <option key={s}>{s}</option>)}</select>
      <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="price">Lowest price</option><option value="high">Highest price</option><option value="discount">Biggest discount</option></select>
    </div>
    <p className="sourceSummary">{shown.length} products. Stores cannot pay to rank higher.</p>
    {shown.length ? <div className="productGrid">{shown.map(p => <ProductCard key={p.key} type={type} product={p} />)}</div>
      : <div className="empty"><h3>{failed ? "Prices are not available right now" : "No matching promotions"}</h3><p>{failed ? "Please try again in a few minutes." : "We only show offers actually collected from retailer pages."}</p></div>}
  </>;
}
