"use client";
import { useShelf, type Item } from "@/lib/useShelf";

export default function ShelfButtons({ item }: { item: Item }) {
  const saved = useShelf("saved"), compare = useShelf("compare");
  return <div className="actions">
    <button className={saved.has(item.key) ? "chip selected" : "chip"} aria-pressed={saved.has(item.key)} onClick={() => saved.toggle(item)}>{saved.has(item.key) ? "Saved" : "Save"}</button>
    <label><input type="checkbox" checked={compare.has(item.key)} disabled={!compare.has(item.key) && compare.full} onChange={() => compare.toggle(item)} /> Compare</label>
  </div>;
}
