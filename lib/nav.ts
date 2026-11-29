import { CATEGORIES } from "./categories";

export const GROUPS = [
  { name: "Appliances", subs: ["Fridges", "Freezers", "Televisions", "Washing machines", "Air conditioners", "Cookers"] },
  { name: "Phones & tablets", subs: ["Smartphones", "Feature phones", "Tablets", "Phone accessories"] },
  { name: "Computers", subs: ["Laptops", "Desktops", "Monitors", "Computer accessories"] },
  { name: "Fashion", subs: ["Men's clothing", "Women's clothing", "Shoes", "Bags"] },
  { name: "Home & living", subs: ["Furniture", "Kitchenware", "Bedding", "Lighting"] },
  { name: "Groceries", subs: ["Food", "Drinks", "Household supplies"] },
  { name: "Automotive", subs: ["Car parts", "Tyres", "Automotive accessories"] },
  { name: "Beauty & health", subs: ["Skincare", "Haircare", "Personal care"] }
];

export const isType = (value: unknown): value is string => typeof value === "string" && Object.hasOwn(CATEGORIES, value);
export const catalogueHref = (type: string) => "/catalogue?type=" + encodeURIComponent(type);
export const productHref = (type: string, key: string) => "/product?" + new URLSearchParams({ type, key }).toString();
