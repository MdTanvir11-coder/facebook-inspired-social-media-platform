import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, groups, listings, posts, reports, users, videos } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function GET() {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  if (user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [[userCount], [postCount], [commentCount], [groupCount], [listingCount], [videoCount], reportRows, recentUsers] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(users),
    db.select({ count: sql<number>`count(*)::int` }).from(posts),
    db.select({ count: sql<number>`count(*)::int` }).from(comments),
    db.select({ count: sql<number>`count(*)::int` }).from(groups),
    db.select({ count: sql<number>`count(*)::int` }).from(listings),
    db.select({ count: sql<number>`count(*)::int` }).from(videos),
    db.select().from(reports).orderBy(reports.createdAt).limit(20),
    db.select().from(users).orderBy(sql`${users.createdAt} desc`).limit(6),
  ]);

  return NextResponse.json({
    stats: {
      users: userCount.count,
      posts: postCount.count,
      comments: commentCount.count,
      groups: groupCount.count,
      listings: listingCount.count,
      videos: videoCount.count,
      revenue: Math.round(listingCount.count * 43.5 + postCount.count * 2.1),
    },
    reports: reportRows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    recentUsers: recentUsers.map((u) => ({ id: u.id, name: u.name, email: u.email, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString() })),
  });
}
