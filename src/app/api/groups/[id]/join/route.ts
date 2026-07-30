import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const groupId = Number(id);

  const existing = await db
    .select()
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, user.id)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(groupMembers).where(eq(groupMembers.id, existing[0].id));
    return NextResponse.json({ isMember: false });
  }
  await db.insert(groupMembers).values({ groupId, userId: user.id, role: "member" });
  return NextResponse.json({ isMember: true });
}
