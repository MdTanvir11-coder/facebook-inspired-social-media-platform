import { NextRequest, NextResponse } from "next/server";
import { desc, gt, inArray } from "drizzle-orm";
import { db } from "@/db";
import { stories, users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { z } from "zod";

export async function GET() {
  const rows = await db.select().from(stories).where(gt(stories.expiresAt, new Date())).orderBy(desc(stories.createdAt));
  const userIds = Array.from(new Set(rows.map((r) => r.userId)));
  const userRows = userIds.length ? await db.select().from(users).where(inArray(users.id, userIds)) : [];
  const map = new Map(userRows.map((u) => [u.id, u]));

  return NextResponse.json({
    stories: rows.map((s) => ({
      id: s.id,
      mediaUrl: s.mediaUrl,
      caption: s.caption,
      backgroundColor: s.backgroundColor,
      createdAt: s.createdAt.toISOString(),
      author: { id: map.get(s.userId)?.id ?? 0, name: map.get(s.userId)?.name ?? "Unknown", avatarUrl: map.get(s.userId)?.avatarUrl ?? "" },
    })),
  });
}

const schema = z.object({
  mediaUrl: z.string().optional().default(""),
  caption: z.string().optional().default(""),
  backgroundColor: z.string().optional().default("linear-gradient(135deg,#4f46e5,#0ea5e9)"),
});

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const [story] = await db
    .insert(stories)
    .values({ userId: user.id, mediaUrl: parsed.data.mediaUrl, caption: parsed.data.caption, backgroundColor: parsed.data.backgroundColor, expiresAt })
    .returning();

  return NextResponse.json({ story }, { status: 201 });
}
