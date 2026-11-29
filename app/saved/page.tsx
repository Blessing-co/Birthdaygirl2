"use client";
import Link from "next/link";
import { money } from "@/lib/format";
import { productHref } from "@/lib/nav";
import { useShelf } from "@/lib/useShelf";

export default function Saved() {
  const { items, ready, toggle } = useShelf("saved");
  return <section className="wrap browse">
    <div className="sectionhead"><h2>Saved items</h2><span className="muted">Kept on this device only</span></div>
    {!ready ? null : items.length === 0
      ? <div className="empty"><h3>No saved items</h3><p><Link href="/catalogue">Browse the catalogue and press “Save”.</Link></p></div>
      : <div className="sourceList">{items.map(p => <div className="sourceRow" key={p.key}>
          <span><Link href={productHref(p.type, p.key)}>{p.name}</Link><br /><b>{money(p.lowest, p.currency)}</b> when saved, at {p.store}</span>
          <span><a href={p.url} target="_blank" rel="noopener noreferrer">Go to store ↗</a> <button className="chip" onClick={() => toggle(p)}>Remove</button></span>
        </div>)}</div>}
  </section>;
}
