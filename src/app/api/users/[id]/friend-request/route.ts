import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { friendships } from "@/db/schema";
import { requireAuth, isResponse, notifyUser } from "@/lib/api-helpers";
import { getFriendshipRow } from "@/lib/friends-helpers";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const otherId = Number(id);
  if (otherId === user.id) return NextResponse.json({ error: "Cannot friend yourself" }, { status: 400 });

  const existing = await getFriendshipRow(user.id, otherId);
  if (existing) {
    if (existing.status === "pending" && existing.requesterId === otherId) {
      await db.update(friendships).set({ status: "accepted" }).where(eq(friendships.id, existing.id));
      await notifyUser({ userId: otherId, actorId: user.id, type: "friend_accept", message: `${user.name} accepted your friend request` });
      return NextResponse.json({ status: "friends" });
    }
    return NextResponse.json({ status: existing.status });
  }

  await db.insert(friendships).values({ requesterId: user.id, addresseeId: otherId, status: "pending" });
  await notifyUser({ userId: otherId, actorId: user.id, type: "friend_request", message: `${user.name} sent you a friend request` });
  return NextResponse.json({ status: "pending_sent" }, { status: 201 });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const otherId = Number(id);

  const existing = await getFriendshipRow(user.id, otherId);
  if (existing) {
    await db.delete(friendships).where(eq(friendships.id, existing.id));
  }
  return NextResponse.json({ status: "none" });
}
