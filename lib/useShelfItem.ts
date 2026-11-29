import type { Product } from "./catalogue";

export type Item = {
  type: string; key: string; name: string; brand: string; specs: string[]; image: string;
  currency: string; lowest: number; bestDiscount: number | null; store: string; url: string;
};

export const toItem = (type: string, p: Product): Item => ({
  type, key: p.key, name: p.name, brand: p.brand, specs: p.specs, image: p.image, currency: p.currency,
  lowest: p.lowest, bestDiscount: p.bestDiscount, store: p.offers[0].merchant, url: p.offers[0].url
});

