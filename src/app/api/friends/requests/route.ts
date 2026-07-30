import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { friendships, users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function GET() {
  const user = await requireAuth();
  if (isResponse(user)) return user;

  const incoming = await db
    .select()
    .from(friendships)
    .where(and(eq(friendships.addresseeId, user.id), eq(friendships.status, "pending")));
  const outgoing = await db
    .select()
    .from(friendships)
    .where(and(eq(friendships.requesterId, user.id), eq(friendships.status, "pending")));

  const requesterIds = incoming.map((r) => r.requesterId);
  const addresseeIds = outgoing.map((r) => r.addresseeId);
  const allIds = Array.from(new Set([...requesterIds, ...addresseeIds]));
  const userRows = allIds.length ? await db.select().from(users).where(inArray(users.id, allIds)) : [];
  const map = new Map(userRows.map((u) => [u.id, u]));

  return NextResponse.json({
    incoming: incoming.map((r) => ({
      id: map.get(r.requesterId)?.id,
      name: map.get(r.requesterId)?.name,
      avatarUrl: map.get(r.requesterId)?.avatarUrl,
    })),
    outgoing: outgoing.map((r) => ({
      id: map.get(r.addresseeId)?.id,
      name: map.get(r.addresseeId)?.name,
      avatarUrl: map.get(r.addresseeId)?.avatarUrl,
    })),
  });
}
