import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { collectCategory } from "../lib/collect";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
const fridge = { title: "Hisense 120L Fridge", vendor: "Hisense", handle: "hisense-120l", images: [{ src: "/f.jpg" }],
  variants: [{ price: "1800.00", compare_at_price: "2400.00" }, { price: "1900.00", compare_at_price: "2300.00" }] };

// Pretend that only one store, "Mehia", is a Shopify shop; every other address refuses the request.
function fakeStores(handler: (url: URL) => Response | null) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    return handler(url) ?? new Response("blocked", { status: 403, headers: { "content-type": "text/html" } });
  }) as typeof fetch;
}

test("reads Shopify sale prices and uses the store's own currency", async () => {
  fakeStores(url => url.hostname !== "mehia.com.gh" ? null
    : url.pathname === "/products.json" ? json({ products: [fridge, { title: "Plain Fridge", handle: "plain", variants: [{ price: "900", compare_at_price: null }] }] })
    : url.pathname === "/meta.json" ? json({ currency: "GHS" }) : null);
  const data = await collectCategory("Fridges", "Ghana");
  const mehia = data.offers.filter(o => o.merchant === "Mehia");
  assert.equal(mehia.length, 1);
  assert.deepEqual([mehia[0].oldPrice, mehia[0].newPrice, mehia[0].currency, mehia[0].discount], [2400, 1800, "GHS", 25]);
  assert.equal(mehia[0].url, "https://mehia.com.gh/products/hisense-120l");
});

test("does not guess a currency when the Shopify store does not state one", async () => {
  fakeStores(url => url.hostname !== "mehia.com.gh" ? null
    : url.pathname === "/products.json" ? json({ products: [fridge] }) : null);
  const data = await collectCategory("Fridges", "Ghana");
  assert.equal(data.offers.filter(o => o.merchant === "Mehia").length, 0);
  assert.equal(data.sources.find(s => s.source === "Mehia")?.status, "no_matching_public_promotions");
});

test("explains why a store is blocked", async () => {
  fakeStores(() => null);
  const data = await collectCategory("Fridges", "Ghana");
  const jumia = data.sources.find(s => s.source === "Jumia Ghana");
  assert.equal(jumia?.status, "blocked_or_unavailable");
  assert.match(jumia?.note || "", /HTTP 403/);
});

test("a store that answers is not reported as blocked", async () => {
  fakeStores(url => url.hostname === "melcom.com" && url.pathname === "/" ? new Response("<html><body>No products</body></html>", { status: 200, headers: { "content-type": "text/html" } }) : null);
  const data = await collectCategory("Fridges", "Ghana");
  const melcom = data.sources.find(s => s.source === "Melcom");
  assert.equal(melcom?.status, "no_matching_public_promotions");
  assert.equal(melcom?.note, undefined);
});
