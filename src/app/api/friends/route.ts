import { NextRequest, NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";
import { getAcceptedFriendIds } from "@/lib/friends-helpers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const viewer = await getCurrentUser();
  const userId = Number(searchParams.get("userId") || viewer?.id || 0);
  if (!userId) return NextResponse.json({ friends: [] });

  const friendIds = await getAcceptedFriendIds(userId);
  const rows = friendIds.length ? await db.select().from(users).where(inArray(users.id, friendIds)) : [];
  return NextResponse.json({
    friends: rows.map((u) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl, bio: u.bio })),
  });
}
