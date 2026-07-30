import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts, reactions } from "@/db/schema";
import { requireAuth, isResponse, notifyUser } from "@/lib/api-helpers";
import { reactionSchema } from "@/lib/validations";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const postId = Number(id);

  const body = await req.json();
  const parsed = reactionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });

  const [post] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const existing = await db
    .select()
    .from(reactions)
    .where(and(eq(reactions.postId, postId), eq(reactions.userId, user.id)))
    .limit(1);

  if (existing.length > 0) {
    if (existing[0].type === parsed.data.type) {
      await db.delete(reactions).where(eq(reactions.id, existing[0].id));
      return NextResponse.json({ myReaction: null });
    }
    await db.update(reactions).set({ type: parsed.data.type }).where(eq(reactions.id, existing[0].id));
    return NextResponse.json({ myReaction: parsed.data.type });
  }

  await db.insert(reactions).values({ postId, userId: user.id, type: parsed.data.type });
  await notifyUser({
    userId: post.authorId,
    actorId: user.id,
    type: "like",
    entityId: postId,
    message: `${user.name} reacted ${parsed.data.type} to your post`,
  });
  return NextResponse.json({ myReaction: parsed.data.type });
}
