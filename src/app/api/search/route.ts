import { NextRequest, NextResponse } from "next/server";
import { ilike } from "drizzle-orm";
import { db } from "@/db";
import { groups, listings, pages, posts, users, videos } from "@/db/schema";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  if (!q.trim()) {
    return NextResponse.json({ users: [], posts: [], groups: [], pages: [], listings: [], videos: [] });
  }

  const [userRows, postRows, groupRows, pageRows, listingRows, videoRows] = await Promise.all([
    db.select().from(users).where(ilike(users.name, `%${q}%`)).limit(6),
    db.select().from(posts).where(ilike(posts.content, `%${q}%`)).limit(6),
    db.select().from(groups).where(ilike(groups.name, `%${q}%`)).limit(6),
    db.select().from(pages).where(ilike(pages.name, `%${q}%`)).limit(6),
    db.select().from(listings).where(ilike(listings.title, `%${q}%`)).limit(6),
    db.select().from(videos).where(ilike(videos.title, `%${q}%`)).limit(6),
  ]);

  return NextResponse.json({
    users: userRows.map((u) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl })),
    posts: postRows.map((p) => ({ id: p.id, content: p.content })),
    groups: groupRows.map((g) => ({ id: g.id, name: g.name, coverUrl: g.coverUrl })),
    pages: pageRows.map((p) => ({ id: p.id, name: p.name, avatarUrl: p.avatarUrl })),
    listings: listingRows.map((l) => ({ id: l.id, title: l.title, imageUrl: l.imageUrl, price: l.price })),
    videos: videoRows.map((v) => ({ id: v.id, title: v.title, thumbnailUrl: v.thumbnailUrl })),
  });
}
