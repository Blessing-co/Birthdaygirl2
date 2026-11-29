"use client";
import { useCallback, useEffect, useState } from "react";
import type { Item } from "./useShelfItem";

export type { Item };
export { toItem } from "./useShelfItem";

// Browser storage can be edited or broken, so check what comes back.
const valid = (x: Item) => x && typeof x.key === "string" && typeof x.name === "string" &&
  typeof x.type === "string" && typeof x.lowest === "number" && Array.isArray(x.specs) && /^https?:\/\//.test(x.url);

function load(name: string): Item[] {
  try {
    const list = JSON.parse(localStorage.getItem(name) || "[]");
    return Array.isArray(list) ? list.filter(valid) : [];
  } catch { return []; }
}

// A list kept on this device only: "saved" items or the "compare" tray.
export function useShelf(shelf: "saved" | "compare") {
  const name = "pf-" + shelf, limit = shelf === "compare" ? 3 : 50;
  const [items, setItems] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setItems(load(name));
    sync(); setReady(true);
    window.addEventListener("storage", sync); window.addEventListener(name, sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(name, sync); };
  }, [name]);
  const save = useCallback((list: Item[]) => {
    setItems(list);
    try { localStorage.setItem(name, JSON.stringify(list)); window.dispatchEvent(new Event(name)); } catch { /* storage is off */ }
  }, [name]);
  const has = (key: string) => items.some(i => i.key === key);
  const toggle = (item: Item) => save(has(item.key) ? items.filter(i => i.key !== item.key) : items.length < limit ? [...items, item] : items);
  return { items, ready, has, toggle, full: items.length >= limit, clear: () => save([]) };
}
