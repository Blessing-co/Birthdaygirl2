import Link from "next/link";
export default function NotFound() {
  return <section className="wrap browse"><div className="empty"><h3>Page not found</h3><p><Link href="/">Go to the home page</Link></p></div></section>;
}
