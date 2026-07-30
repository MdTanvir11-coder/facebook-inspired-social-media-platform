import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts, reactions, savedPosts, shares, users } from "@/db/schema";

export interface EnrichedPost {
  id: number;
  content: string;
  images: string[];
  videoUrl: string;
  backgroundColor: string;
  feeling: string;
  location: string;
  privacy: string;
  pollOptions: { text: string; votes: number[] }[];
  groupId: number | null;
  pageId: number | null;
  isSponsored: boolean;
  createdAt: string;
  author: {
    id: number;
    name: string;
    avatarUrl: string;
  };
  reactionCounts: Record<string, number>;
  totalReactions: number;
  myReaction: string | null;
  commentCount: number;
  shareCount: number;
  isSaved: boolean;
}

export async function enrichPosts(postRows: (typeof posts.$inferSelect)[], viewerId: number | null): Promise<EnrichedPost[]> {
  if (postRows.length === 0) return [];
  const postIds = postRows.map((p) => p.id);
  const authorIds = Array.from(new Set(postRows.map((p) => p.authorId)));

  const authors = await db.select().from(users).where(inArray(users.id, authorIds));
  const authorMap = new Map(authors.map((a) => [a.id, a]));

  const reactionRows = await db.select().from(reactions).where(inArray(reactions.postId, postIds));
  const commentRows = await db
    .select({ postId: comments.postId, count: sql<number>`count(*)::int` })
    .from(comments)
    .where(inArray(comments.postId, postIds))
    .groupBy(comments.postId);
  const shareRows = await db
    .select({ postId: shares.postId, count: sql<number>`count(*)::int` })
    .from(shares)
    .where(inArray(shares.postId, postIds))
    .groupBy(shares.postId);

  const commentCountMap = new Map(commentRows.map((r) => [r.postId, r.count]));
  const shareCountMap = new Map(shareRows.map((r) => [r.postId, r.count]));

  let savedSet = new Set<number>();
  if (viewerId) {
    const savedRows = await db
      .select()
      .from(savedPosts)
      .where(and(inArray(savedPosts.postId, postIds), eq(savedPosts.userId, viewerId)));
    savedSet = new Set(savedRows.map((s) => s.postId));
  }

  return postRows.map((post) => {
    const postReactions = reactionRows.filter((r) => r.postId === post.id);
    const reactionCounts: Record<string, number> = {};
    for (const r of postReactions) {
      reactionCounts[r.type] = (reactionCounts[r.type] || 0) + 1;
    }
    const myReaction = viewerId ? postReactions.find((r) => r.userId === viewerId)?.type ?? null : null;
    const author = authorMap.get(post.authorId);

    return {
      id: post.id,
      content: post.content || "",
      images: (post.images as string[]) || [],
      videoUrl: post.videoUrl || "",
      backgroundColor: post.backgroundColor || "",
      feeling: post.feeling || "",
      location: post.location || "",
      privacy: post.privacy,
      pollOptions: (post.pollOptions as { text: string; votes: number[] }[]) || [],
      groupId: post.groupId,
      pageId: post.pageId,
      isSponsored: !!post.isSponsored,
      createdAt: post.createdAt.toISOString(),
      author: {
        id: author?.id ?? 0,
        name: author?.name ?? "Unknown",
        avatarUrl: author?.avatarUrl ?? "",
      },
      reactionCounts,
      totalReactions: postReactions.length,
      myReaction,
      commentCount: commentCountMap.get(post.id) ?? 0,
      shareCount: shareCountMap.get(post.id) ?? 0,
      isSaved: savedSet.has(post.id),
    };
  });
}

export async function getPostFeedQuery() {
  return db.select().from(posts).where(and(eq(posts.isDraft, false))).orderBy(desc(posts.createdAt));
}
