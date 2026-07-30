import { NextRequest, NextResponse } from "next/server";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

export async function GET() {
  const viewer = await getCurrentUser();
  const rows = await db.select().from(groups).orderBy(desc(groups.createdAt));
  const groupIds = rows.map((g) => g.id);
  const memberCounts = groupIds.length
    ? await db.select({ groupId: groupMembers.groupId, count: sql<number>`count(*)::int` }).from(groupMembers).where(inArray(groupMembers.groupId, groupIds)).groupBy(groupMembers.groupId)
    : [];
  const countMap = new Map(memberCounts.map((c) => [c.groupId, c.count]));

  let myMemberships = new Set<number>();
  if (viewer) {
    const rowsM = await db.select().from(groupMembers).where(eq(groupMembers.userId, viewer.id));
    myMemberships = new Set(rowsM.map((m) => m.groupId));
  }

  return NextResponse.json({
    groups: rows.map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      coverUrl: g.coverUrl,
      privacy: g.privacy,
      ownerId: g.ownerId,
      memberCount: countMap.get(g.id) ?? 0,
      isMember: myMemberships.has(g.id),
    })),
  });
}

const schema = z.object({
  name: z.string().min(2).max(150),
  description: z.string().optional().default(""),
  privacy: z.enum(["public", "private"]).optional().default("public"),
  coverUrl: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const [group] = await db.insert(groups).values({ ...parsed.data, ownerId: user.id }).returning();
  await db.insert(groupMembers).values({ groupId: group.id, userId: user.id, role: "admin" });
  return NextResponse.json({ group }, { status: 201 });
}
