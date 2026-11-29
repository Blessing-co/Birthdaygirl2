"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SOURCES } from "@/lib/collect";
import { isType } from "@/lib/nav";
import { COOKIE, isAdmin, isAdminUser } from "@/lib/server/admin";
import { authClient, db } from "@/lib/server/db";
import { refresh } from "@/lib/server/offers";

export async function signIn(form: FormData) {
  const auth = authClient();
  if (!auth || !db()) redirect("/admin");
  const { data, error } = await auth.auth.signInWithPassword({
    email: String(form.get("email") || ""), password: String(form.get("password") || "")
  });
  // Same message for a wrong password and a non-admin account.
  if (error || !data.session || !(await isAdminUser(data.user.id))) redirect("/admin?error=1");
  (await cookies()).set(COOKIE, data.session.access_token, {
    httpOnly: true, secure: true, sameSite: "strict", path: "/admin", maxAge: data.session.expires_in
  });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function setStore(form: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const name = String(form.get("name"));
  if (!SOURCES.some(s => s.name === name)) return;
  const { error } = await db()!.from("pf_store_settings")
    .upsert({ name, enabled: form.get("enabled") === "true", updated_at: new Date().toISOString() });
  if (error) throw error;
  revalidatePath("/admin");
}

export async function refreshNow(form: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const type = form.get("type");
  if (!isType(type)) return;
  await refresh(type);
  revalidatePath("/admin");
}
