import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts, shares } from "@/db/schema";
import { requireAuth, isResponse, notifyUser } from "@/lib/api-helpers";
import { enrichPosts } from "@/lib/posts-helpers";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const postId = Number(id);

  const [original] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (!original) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  await db.insert(shares).values({ postId, userId: user.id });
  const [copy] = await db
    .insert(posts)
    .values({
      authorId: user.id,
      content: original.content,
      images: original.images,
      videoUrl: original.videoUrl,
      backgroundColor: original.backgroundColor,
      privacy: "public",
    })
    .returning();

  await notifyUser({
    userId: original.authorId,
    actorId: user.id,
    type: "share",
    entityId: postId,
    message: `${user.name} shared your post`,
  });

  const enriched = await enrichPosts([copy], user.id);
  return NextResponse.json({ post: enriched[0] }, { status: 201 });
}
