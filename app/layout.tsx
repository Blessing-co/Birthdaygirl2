import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "PromoFinder | Discover offers in Ghana",
  description: "Compare discounts and sales from online stores in Ghana."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <SiteHeader />
    <main>{children}</main>
    <footer className="footer"><div className="wrap">PromoFinder · Independent promotion discovery. Always confirm the final price, stock and promotion dates with the seller.</div></footer>
  </body></html>;
}
