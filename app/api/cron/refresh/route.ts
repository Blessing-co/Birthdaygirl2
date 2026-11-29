import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/categories";
import { db } from "@/lib/server/db";
import { refresh } from "@/lib/server/offers";

export const maxDuration = 60;

function allowed(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") || "");
  const wanted = Buffer.from("Bearer " + secret);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

// Run daily by Vercel: refreshes the two categories that are most out of date.
export async function GET(request: NextRequest) {
  if (!allowed(request)) return new NextResponse(null, { status: 401 });
  const client = db();
  if (!client) return new NextResponse(null, { status: 503 });
  const { data, error } = await client.from("pf_snapshots").select("subcategory,checked_at");
  if (error) return new NextResponse(null, { status: 502 });
  const age = new Map(data.map(r => [r.subcategory as string, r.checked_at ? Date.parse(r.checked_at) : 0]));
  const oldest = Object.keys(CATEGORIES).sort((a, b) => (age.get(a) ?? 0) - (age.get(b) ?? 0)).slice(0, 2);
  const done = await Promise.allSettled(oldest.map(refresh));
  return NextResponse.json({ refreshed: done.filter(r => r.status === "fulfilled" && r.value).length });
}
