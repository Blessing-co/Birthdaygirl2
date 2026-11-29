import { SOURCES } from "@/lib/collect";
import { when } from "@/lib/format";
import { GROUPS } from "@/lib/nav";
import { isAdmin } from "@/lib/server/admin";
import { authClient, db } from "@/lib/server/db";
import { disabledStores } from "@/lib/server/offers";
import type { SourceResult } from "@/lib/types";
import { refreshNow, setStore, signIn, signOut } from "./actions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Admin | PromoFinder", robots: { index: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!db() || !authClient()) return <section className="wrap browse"><div className="empty"><h3>Admin is not set up yet</h3><p>Add the Supabase environment variables, then redeploy. See the README.</p></div></section>;
  if (!(await isAdmin())) {
    const { error } = await searchParams;
    return <section className="wrap browse"><div className="empty"><h3>Admin sign in</h3>
      {error && <p role="alert">Sign in failed.</p>}
      <form action={signIn} className="filters login">
        <input name="email" type="email" aria-label="Email" placeholder="Email" required autoComplete="username" />
        <input name="password" type="password" aria-label="Password" placeholder="Password" required autoComplete="current-password" />
        <button className="chip selected">Sign in</button>
      </form></div></section>;
  }
  const [off, snapshots] = await Promise.all([disabledStores(), db()!.from("pf_snapshots").select("subcategory,sources,checked_at").order("checked_at", { ascending: false })]);
  const rows = (snapshots.data || []).filter(r => r.checked_at);
  const health = (name: string) => {
    const seen = rows.flatMap(r => (r.sources as SourceResult[]).filter(s => s.source === name));
    return seen.length ? seen.filter(s => s.status === "blocked_or_unavailable").length + " of " + seen.length + " checks failed" : "Not checked yet";
  };
  return <section className="wrap browse">
    <div className="sectionhead"><h2>Admin</h2><form action={signOut}><button className="chip">Sign out</button></form></div>
    <section className="sourceList"><h3>Stores</h3>{SOURCES.map(s => { const on = !off.includes(s.name); return <div className="sourceRow" key={s.name}>
      <span>{s.name}<br /><small className="muted">{health(s.name)}</small></span>
      <form action={setStore}><input type="hidden" name="name" value={s.name} /><input type="hidden" name="enabled" value={String(!on)} /><button className={on ? "chip selected" : "chip"}>{on ? "On: switch off" : "Off: switch on"}</button></form>
    </div>; })}</section>
    <section className="sourceList"><h3>Refresh prices</h3>
      <form action={refreshNow} className="filters"><select name="type" aria-label="Product type">{GROUPS.flatMap(g => g.subs).map(s => <option key={s}>{s}</option>)}</select><button className="chip selected">Refresh now</button></form>
      <p className="muted">A category can be refreshed once every 5 minutes.</p>
      {rows.map(r => <div className="sourceRow" key={r.subcategory}><span>{r.subcategory}</span><span>{when(r.checked_at)}</span></div>)}
    </section>
  </section>;
}
