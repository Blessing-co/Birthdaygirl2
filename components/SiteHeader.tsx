"use client";
import Link from "next/link";
import { useShelf } from "@/lib/useShelf";

export default function SiteHeader() {
  const saved = useShelf("saved"), compare = useShelf("compare");
  return <header className="top"><div className="wrap topinner">
    <Link className="brand" href="/">Promo<span>Finder</span></Link>
    <nav className="nav">
      <Link href="/catalogue">Catalogue</Link>
      <Link href="/compare">Compare{compare.items.length ? " (" + compare.items.length + ")" : ""}</Link>
      <Link href="/saved">Saved{saved.items.length ? " (" + saved.items.length + ")" : ""}</Link>
      <Link href="/how-it-works">How it works</Link>
    </nav>
  </div></header>;
}
