import type { Snapshot } from "./types";

const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

// When a store is down, keep its last saved offers (for up to 7 days) instead of losing them.
export function mergeSnapshot(previous: Snapshot | null, next: Snapshot, now = Date.now()): Snapshot {
  if (!previous) return next;
  const down = new Set(next.sources.filter(s => s.status === "blocked_or_unavailable").map(s => s.source));
  const kept = previous.offers.filter(o => down.has(o.merchant) && now - Date.parse(o.checkedAt) < KEEP_MS);
  return { ...next, offers: [...next.offers, ...kept] };
}
