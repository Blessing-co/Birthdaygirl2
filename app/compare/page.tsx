"use client";
import Link from "next/link";
import { money } from "@/lib/format";
import { productHref } from "@/lib/nav";
import { useShelf, type Item } from "@/lib/useShelf";

export default function Compare() {
  const { items, ready, toggle, clear } = useShelf("compare");
  const rows: [string, (p: Item) => React.ReactNode][] = [
    ["Product", p => <Link href={productHref(p.type, p.key)}><b>{p.name}</b></Link>],
    ["Brand", p => p.brand],
    ["Size / capacity", p => p.specs.join(", ") || "Not stated"],
    ["Lowest price", p => money(p.lowest, p.currency)],
    ["Best discount", p => p.bestDiscount === null ? "Not stated" : p.bestDiscount + "%"],
    ["Cheapest at", p => <a href={p.url} target="_blank" rel="noopener noreferrer">{p.store} ↗</a>],
    ["", p => <button className="chip" onClick={() => toggle(p)}>Remove</button>]
  ];
  return <section className="wrap browse">
    <div className="sectionhead"><h2>Compare</h2><span className="muted">Up to 3 products. Prices are as they were when you added them.</span></div>
    {!ready ? null : items.length === 0
      ? <div className="empty"><h3>Nothing to compare yet</h3><p><Link href="/catalogue">Tick “Compare” on products in the catalogue.</Link></p></div>
      : <div className="compare"><div className="compareHead"><b>{items.length} of 3</b><button className="chip" onClick={clear}>Clear</button></div>
        <div className="tableScroll"><table><tbody>{rows.map(([label, cell]) => <tr key={label}><th>{label}</th>{items.map(p => <td key={p.key}>{cell(p)}</td>)}</tr>)}</tbody></table></div></div>}
  </section>;
}
