import "server-only";
import { unstable_cache } from "next/cache";
import { after } from "next/server";
import { collectCategory, SOURCES } from "../collect";
import { mergeSnapshot } from "../snapshot";
import type { Snapshot } from "../types";
import { db } from "./db";

// Saved or cached offers from a store that was removed or switched off are never shown.
const allowed = (data: Snapshot, off: string[]): Snapshot => {
  const ok = (name: string) => !off.includes(name) && SOURCES.some(s => s.name === name);
  return { ...data, offers: data.offers.filter(o => ok(o.merchant)), sources: data.sources.filter(s => ok(s.source)) };
};

const FRESH_MS = 30 * 60 * 1000;
const allDown = (s: Snapshot) => s.sources.every(x => x.status === "blocked_or_unavailable");

// Used when there is no database. A total failure is thrown so it is not cached.
const live = unstable_cache(async (type: string) => {
  const data = await collectCategory(type);
  if (allDown(data)) throw new Error("All stores unavailable");
  return data;
}, ["offers-v4"], { revalidate: 1800 });

export async function disabledStores(): Promise<string[]> {
  const client = db();
  if (!client) return [];
  const { data, error } = await client.from("pf_store_settings").select("name").eq("enabled", false);
  if (error) throw error;
  return data.map(row => row.name as string);
}

async function read(type: string): Promise<Snapshot | null> {
  const { data, error } = await db()!.from("pf_snapshots").select("offers,sources,checked_at").eq("subcategory", type).maybeSingle();
  if (error) throw error;
  return data?.checked_at ? { offers: data.offers, sources: data.sources, checkedAt: data.checked_at } : null;
}

// Collects and saves one category. Returns null if another request is already doing it.
export async function refresh(type: string): Promise<Snapshot | null> {
  const client = db();
  if (!client) return null;
  const claim = await client.rpc("pf_claim_refresh", { p_subcategory: type });
  if (claim.error) throw claim.error;
  if (!claim.data) return null;
  const merged = mergeSnapshot(await read(type), await collectCategory(type, await disabledStores()));
  const { error } = await client.from("pf_snapshots")
    .update({ offers: merged.offers, sources: merged.sources, checked_at: merged.checkedAt }).eq("subcategory", type);
  if (error) throw error;
  return merged;
}

const EMPTY = (): Snapshot => ({ offers: [], sources: [], checkedAt: new Date().toISOString() });

// Never throws: saved prices first, a live collection second, an empty result last.
export async function getOffers(type: string): Promise<Snapshot & { failed?: boolean }> {
  if (db()) {
    try {
      const [saved, off] = await Promise.all([read(type), disabledStores()]);
      if (saved) {
        if (Date.now() - Date.parse(saved.checkedAt) > FRESH_MS) {
          after(() => refresh(type).catch(error => console.error("refresh failed", type, error)));
        }
        return allowed(saved, off);
      }
      const fresh = await refresh(type);
      return fresh ? allowed(fresh, off) : { ...EMPTY(), failed: true };
    } catch (error) {
      console.error("database unavailable, collecting live", error);
    }
  }
  try { return allowed(await live(type), []); }
  catch (error) {
    console.error("collection failed", type, error);
    return { ...EMPTY(), failed: true };
  }
}
