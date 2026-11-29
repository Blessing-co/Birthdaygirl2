import { test } from "node:test";
import assert from "node:assert/strict";
import { sameSite } from "../lib/parse";
import { mergeSnapshot } from "../lib/snapshot";
import { elsewhere } from "../lib/elsewhere";
import { collectCategory, SOURCES } from "../lib/collect";
import type { Offer, Snapshot } from "../lib/types";

test("buy links must stay on the store's own site", () => {
  assert.equal(sameSite("https://www.shop.test/p", "https://shop.test/"), true);
  assert.equal(sameSite("https://m.shop.test/p", "https://www.shop.test/"), true);
  assert.equal(sameSite("https://evilshop.test/p", "https://shop.test/"), false);
  assert.equal(sameSite("https://shop.test.evil.com/p", "https://shop.test/"), false);
});

test("keeps recent offers of a store that is down", () => {
  const now = Date.parse("2026-11-29T00:00:00Z");
  const offer = (merchant: string, checkedAt: string) => ({ merchant, checkedAt }) as Offer;
  const previous: Snapshot = { checkedAt: "", sources: [], offers: [
    offer("Down", "2026-11-28T00:00:00Z"), offer("Down", "2026-11-01T00:00:00Z"), offer("Up", "2026-11-28T00:00:00Z")] };
  const next: Snapshot = { checkedAt: "", offers: [], sources: [
    { source: "Down", status: "blocked_or_unavailable", count: 0 }, { source: "Up", status: "no_matching_public_promotions", count: 0 }] };
  assert.deepEqual(mergeSnapshot(previous, next, now).offers, [previous.offers[0]]);
});

test("shop links encode the search words and Jumia is not collected", () => {
  assert.ok(elsewhere("a&b/c").every(s => s.href.includes("a%26b%2Fc")));
  assert.equal(SOURCES.some(s => s.name.startsWith("Jumia")), false);
});

test("a refusing store is asked once and the reason is reported", async () => {
  const real = globalThis.fetch;
  const asked: string[] = [];
  globalThis.fetch = (async (url: URL) => { asked.push(new URL(url).hostname); return new Response("", { status: 403 }); }) as typeof fetch;
  try {
    const data = await collectCategory("Fridges");
    assert.equal(asked.length, SOURCES.length);
    assert.ok(data.sources.every(s => s.detail === "store refused the request (403)"));
  } finally { globalThis.fetch = real; }
});
