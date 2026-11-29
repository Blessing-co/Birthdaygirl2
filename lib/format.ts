export function money(n: number, currency: string): string {
  try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(n); }
  catch { return currency + " " + n.toFixed(2); }
}
// Ghana time, so the server and the browser print the same thing.
export const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Accra", dateStyle: "medium", timeStyle: "short" });
