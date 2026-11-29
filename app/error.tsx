"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <section className="wrap browse"><div className="empty"><h3>Something went wrong</h3><p>The rest of the site still works.</p><p><button className="chip" onClick={reset}>Try again</button></p></div></section>;
}
