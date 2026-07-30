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

  const row = await getFriendshipRow(user.id, otherId);
  if (!row || row.status !== "pending") return NextResponse.json({ error: "No pending request" }, { status: 404 });

  await db.update(friendships).set({ status: "accepted" }).where(eq(friendships.id, row.id));
  await notifyUser({ userId: otherId, actorId: user.id, type: "friend_accept", message: `${user.name} accepted your friend request` });
  return NextResponse.json({ status: "friends" });
}
