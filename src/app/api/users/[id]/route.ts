import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";
import { getFriendshipStatus, getAcceptedFriendIds } from "@/lib/friends-helpers";
import { toPublicUser } from "@/lib/serialize";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const userId = Number(id);
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const viewer = await getCurrentUser();
  const friendIds = await getAcceptedFriendIds(userId);
  let friendStatus = "none";
  let mutualCount = 0;
  if (viewer) {
    friendStatus = await getFriendshipStatus(viewer.id, userId);
    if (viewer.id !== userId) {
      const myFriendIds = await getAcceptedFriendIds(viewer.id);
      mutualCount = myFriendIds.filter((id2) => friendIds.includes(id2)).length;
    }
  }

  return NextResponse.json({
    user: toPublicUser(user),
    friendCount: friendIds.length,
    friendStatus,
    mutualCount,
    isSelf: viewer?.id === userId,
  });
}
