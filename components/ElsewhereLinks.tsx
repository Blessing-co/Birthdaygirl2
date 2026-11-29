import { elsewhere } from "@/lib/elsewhere";

export default function ElsewhereLinks({ type, query }: { type: string; query: string }) {
  const term = query.trim() || type;
  return <section className="sourceList">
    <h3>Search “{term}” on other shops</h3>
    <div className="chips">{elsewhere(term).map(s => <a key={s.name} className="chip" href={s.href} target="_blank" rel="noopener noreferrer">{s.name}{s.imported ? " (imported)" : ""} ↗</a>)}</div>
    <p className="muted">These open the shop&apos;s own website. Their prices are not compared here. Imported items may cost extra for shipping and import charges.</p>
  </section>;
}
