import { NextRequest, NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts, users } from "@/db/schema";
import { requireAuth, isResponse, notifyUser } from "@/lib/api-helpers";
import { commentSchema } from "@/lib/validations";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const postId = Number(id);
  const rows = await db.select().from(comments).where(eq(comments.postId, postId)).orderBy(comments.createdAt);
  const userIds = Array.from(new Set(rows.map((r) => r.userId)));
  const authorRows = userIds.length ? await db.select().from(users).where(inArray(users.id, userIds)) : [];
  const authorMap = new Map(authorRows.map((a) => [a.id, a]));

  const shaped = rows.map((c) => ({
    id: c.id,
    postId: c.postId,
    parentId: c.parentId,
    content: c.content,
    isEdited: c.isEdited,
    createdAt: c.createdAt.toISOString(),
    author: {
      id: authorMap.get(c.userId)?.id ?? 0,
      name: authorMap.get(c.userId)?.name ?? "Unknown",
      avatarUrl: authorMap.get(c.userId)?.avatarUrl ?? "",
    },
  }));

  return NextResponse.json({ comments: shaped });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const postId = Number(id);

  const body = await req.json();
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });

  const [post] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const [comment] = await db
    .insert(comments)
    .values({ postId, userId: user.id, content: parsed.data.content, parentId: parsed.data.parentId ?? null })
    .returning();

  await notifyUser({
    userId: post.authorId,
    actorId: user.id,
    type: "comment",
    entityId: postId,
    message: `${user.name} commented on your post`,
  });

  return NextResponse.json(
    {
      comment: {
        id: comment.id,
        postId: comment.postId,
        parentId: comment.parentId,
        content: comment.content,
        isEdited: comment.isEdited,
        createdAt: comment.createdAt.toISOString(),
        author: { id: user.id, name: user.name, avatarUrl: user.avatarUrl },
      },
    },
    { status: 201 },
  );
}
