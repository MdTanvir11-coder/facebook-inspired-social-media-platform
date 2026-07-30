import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { users, videos } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");
  const conditions = [];
  if (kind === "shorts") conditions.push(eq(videos.isShort, true));
  if (kind === "live") conditions.push(eq(videos.isLive, true));
  if (kind === "videos") conditions.push(eq(videos.isShort, false));

  const rows = conditions.length
    ? await db.select().from(videos).where(and(...conditions)).orderBy(desc(videos.createdAt))
    : await db.select().from(videos).orderBy(desc(videos.createdAt));

  const uploaderIds = Array.from(new Set(rows.map((r) => r.uploaderId)));
  const uploaderRows = uploaderIds.length ? await db.select().from(users).where(inArray(users.id, uploaderIds)) : [];
  const map = new Map(uploaderRows.map((u) => [u.id, u]));

  return NextResponse.json({
    videos: rows.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl,
      category: v.category,
      isShort: v.isShort,
      isLive: v.isLive,
      views: v.views,
      createdAt: v.createdAt.toISOString(),
      uploader: { id: map.get(v.uploaderId)?.id, name: map.get(v.uploaderId)?.name, avatarUrl: map.get(v.uploaderId)?.avatarUrl },
    })),
  });
}
