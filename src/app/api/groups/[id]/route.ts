import { NextRequest, NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const groupId = Number(id);
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId)).limit(1);
  if (!group) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const members = await db.select().from(groupMembers).where(eq(groupMembers.groupId, groupId));
  const userIds = members.map((m) => m.userId);
  const userRows = userIds.length ? await db.select().from(users).where(inArray(users.id, userIds)) : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));

  const viewer = await getCurrentUser();
  const isMember = viewer ? members.some((m) => m.userId === viewer.id) : false;
  const isAdmin = viewer ? members.some((m) => m.userId === viewer.id && m.role === "admin") : false;

  return NextResponse.json({
    group,
    isMember,
    isAdmin,
    members: members.map((m) => ({
      id: userMap.get(m.userId)?.id,
      name: userMap.get(m.userId)?.name,
      avatarUrl: userMap.get(m.userId)?.avatarUrl,
      role: m.role,
    })),
  });
}
