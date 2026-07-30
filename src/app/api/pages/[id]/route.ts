import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pageFollowers, pages } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const pageId = Number(id);
  const [page] = await db.select().from(pages).where(eq(pages.id, pageId)).limit(1);
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const followers = await db.select().from(pageFollowers).where(eq(pageFollowers.pageId, pageId));
  const viewer = await getCurrentUser();
  const isFollowing = viewer ? followers.some((f) => f.userId === viewer.id) : false;

  return NextResponse.json({ page, followerCount: followers.length, isFollowing });
}
