// Plain links to each shop's own search. Nothing is copied from these sites.
const SHOPS = [
  { name: "Jumia", imported: false, url: (q: string) => "https://www.jumia.com.gh/catalog/?q=" + q },
  { name: "Jiji", imported: false, url: (q: string) => "https://jiji.com.gh/search?query=" + q },
  { name: "Temu", imported: true, url: (q: string) => "https://www.temu.com/search_result.html?search_key=" + q },
  { name: "SHEIN", imported: true, url: (q: string) => "https://www.shein.com/pdsearch/" + q + "/" },
  { name: "Amazon", imported: true, url: (q: string) => "https://www.amazon.com/s?k=" + q }
];

export const elsewhere = (term: string) =>
  SHOPS.map(s => ({ name: s.name, imported: s.imported, href: s.url(encodeURIComponent(term.trim())) }));
