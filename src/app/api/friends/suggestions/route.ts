import { NextResponse } from "next/server";
import { and, eq, ne, notInArray, or } from "drizzle-orm";
import { db } from "@/db";
import { friendships, users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function GET() {
  const user = await requireAuth();
  if (isResponse(user)) return user;

  const related = await db
    .select()
    .from(friendships)
    .where(or(eq(friendships.requesterId, user.id), eq(friendships.addresseeId, user.id)));
  const excludeIds = new Set<number>([user.id]);
  for (const r of related) {
    excludeIds.add(r.requesterId);
    excludeIds.add(r.addresseeId);
  }

  const rows = await db
    .select()
    .from(users)
    .where(excludeIds.size ? notInArray(users.id, Array.from(excludeIds)) : ne(users.id, user.id))
    .limit(8);

  return NextResponse.json({
    suggestions: rows.map((u) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl, work: u.work })),
  });
}
