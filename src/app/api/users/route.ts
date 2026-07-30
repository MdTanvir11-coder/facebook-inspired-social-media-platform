import { NextRequest, NextResponse } from "next/server";
import { ilike, ne, and } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const excludeId = Number(searchParams.get("excludeId") || "0");

  const rows = await db
    .select()
    .from(users)
    .where(and(ilike(users.name, `%${q}%`), excludeId ? ne(users.id, excludeId) : undefined))
    .limit(20);

  return NextResponse.json({
    users: rows.map((u) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl, bio: u.bio })),
  });
}
