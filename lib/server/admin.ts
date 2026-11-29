import "server-only";
import { cookies } from "next/headers";
import { db } from "./db";

export const COOKIE = "pf_admin";

export async function isAdminUser(userId: string): Promise<boolean> {
  const { data } = await db()!.from("pf_admins").select("user_id").eq("user_id", userId).maybeSingle();
  return Boolean(data);
}

// Checked on every admin page view and every admin action.
export async function isAdmin(): Promise<boolean> {
  const client = db();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!client || !token) return false;
  const { data, error } = await client.auth.getUser(token);
  return !error && Boolean(data.user) && isAdminUser(data.user!.id);
}
