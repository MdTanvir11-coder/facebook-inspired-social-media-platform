import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { createPostSchema } from "@/lib/validations";
import { enrichPosts } from "@/lib/posts-helpers";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: NextRequest) {
  const viewer = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page") || "0");
  const authorId = searchParams.get("authorId");
  const groupId = searchParams.get("groupId");
  const pageId = searchParams.get("pageId");
  const limit = 8;

  const conditions = [eq(posts.isDraft, false), or(isNull(posts.scheduledAt), lte(posts.scheduledAt, new Date()))];
  if (authorId) conditions.push(eq(posts.authorId, Number(authorId)));
  if (groupId) conditions.push(eq(posts.groupId, Number(groupId)));
  if (pageId) conditions.push(eq(posts.pageId, Number(pageId)));

  const rows = await db
    .select()
    .from(posts)
    .where(and(...conditions))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(page * limit);

  const enriched = await enrichPosts(rows, viewer?.id ?? null);
  return NextResponse.json({ posts: enriched, hasMore: rows.length === limit });
}

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (isResponse(user)) return user;

  const body = await req.json();
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  const [post] = await db
    .insert(posts)
    .values({
      authorId: user.id,
      content: data.content,
      images: data.images,
      videoUrl: data.videoUrl,
      backgroundColor: data.backgroundColor,
      feeling: data.feeling,
      location: data.location,
      privacy: data.privacy,
      pollOptions: data.pollOptions,
      groupId: data.groupId ?? null,
      pageId: data.pageId ?? null,
      isDraft: data.isDraft,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
    })
    .returning();

  const enriched = await enrichPosts([post], user.id);
  return NextResponse.json({ post: enriched[0] }, { status: 201 });
}
