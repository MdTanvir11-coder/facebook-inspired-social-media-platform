import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { savedPosts } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const postId = Number(id);

  const existing = await db
    .select()
    .from(savedPosts)
    .where(and(eq(savedPosts.postId, postId), eq(savedPosts.userId, user.id)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(savedPosts).where(eq(savedPosts.id, existing[0].id));
    return NextResponse.json({ saved: false });
  }
  await db.insert(savedPosts).values({ postId, userId: user.id });
  return NextResponse.json({ saved: true });
}
