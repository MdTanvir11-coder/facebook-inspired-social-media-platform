import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { friendships } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { getFriendshipRow } from "@/lib/friends-helpers";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const otherId = Number(id);

  const row = await getFriendshipRow(user.id, otherId);
  if (row) {
    await db.update(friendships).set({ status: "blocked", requesterId: user.id, addresseeId: otherId }).where(eq(friendships.id, row.id));
  } else {
    await db.insert(friendships).values({ requesterId: user.id, addresseeId: otherId, status: "blocked" });
  }
  return NextResponse.json({ status: "blocked" });
}
