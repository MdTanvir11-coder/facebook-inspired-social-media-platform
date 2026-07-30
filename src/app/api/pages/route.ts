import { NextRequest, NextResponse } from "next/server";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { pageFollowers, pages } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

export async function GET() {
  const viewer = await getCurrentUser();
  const rows = await db.select().from(pages).orderBy(desc(pages.createdAt));
  const pageIds = rows.map((p) => p.id);
  const followerCounts = pageIds.length
    ? await db.select({ pageId: pageFollowers.pageId, count: sql<number>`count(*)::int` }).from(pageFollowers).where(inArray(pageFollowers.pageId, pageIds)).groupBy(pageFollowers.pageId)
    : [];
  const countMap = new Map(followerCounts.map((c) => [c.pageId, c.count]));

  let myFollows = new Set<number>();
  if (viewer) {
    const rowsM = await db.select().from(pageFollowers).where(eq(pageFollowers.userId, viewer.id));
    myFollows = new Set(rowsM.map((m) => m.pageId));
  }

  return NextResponse.json({
    pages: rows.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      description: p.description,
      coverUrl: p.coverUrl,
      avatarUrl: p.avatarUrl,
      ownerId: p.ownerId,
      followerCount: countMap.get(p.id) ?? 0,
      isFollowing: myFollows.has(p.id),
    })),
  });
}

const schema = z.object({
  name: z.string().min(2).max(150),
  category: z.string().optional().default("Business"),
  description: z.string().optional().default(""),
  coverUrl: z.string().optional().default(""),
  avatarUrl: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const [page] = await db.insert(pages).values({ ...parsed.data, ownerId: user.id }).returning();
  await db.insert(pageFollowers).values({ pageId: page.id, userId: user.id });
  return NextResponse.json({ page }, { status: 201 });
}
