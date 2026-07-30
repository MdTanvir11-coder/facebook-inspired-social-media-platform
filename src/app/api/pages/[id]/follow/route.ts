import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { pageFollowers } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const pageId = Number(id);

  const existing = await db
    .select()
    .from(pageFollowers)
    .where(and(eq(pageFollowers.pageId, pageId), eq(pageFollowers.userId, user.id)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(pageFollowers).where(eq(pageFollowers.id, existing[0].id));
    return NextResponse.json({ isFollowing: false });
  }
  await db.insert(pageFollowers).values({ pageId, userId: user.id });
  return NextResponse.json({ isFollowing: true });
}
