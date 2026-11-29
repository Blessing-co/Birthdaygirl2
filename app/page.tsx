import Link from "next/link";
import { catalogueHref, GROUPS } from "@/lib/nav";

export default function Home() {
  return <>
    <section className="hero"><div className="wrap">
      <div className="eyebrow">Compare promotions from different sellers</div>
      <h1>Find discounts across<br />stores in one place.</h1>
      <p>Browse the catalogue, compare prices and versions, then buy from the original seller.</p>
      <form className="heroSearch glass" action="/catalogue">
        <select name="type" aria-label="Product type">{GROUPS.flatMap(g => g.subs).map(s => <option key={s}>{s}</option>)}</select>
        <input name="q" aria-label="Search" placeholder="Brand or product…" maxLength={80} />
        <button type="submit">Search</button>
      </form>
      <div className="trustline">We do not sell products. Purchases happen on the seller&apos;s platform.</div>
    </div></section>
    <section className="wrap browse">
      <div className="sectionhead"><h2>Catalogue</h2><span className="muted">Choose a category</span></div>
      <div className="categoryGrid">{GROUPS.map(g => <Link key={g.name} className="category" href={catalogueHref(g.subs[0])}>{g.name}</Link>)}</div>
    </section>
  </>;
}
