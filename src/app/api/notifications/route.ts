import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { notifications, users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function GET() {
  const user = await requireAuth();
  if (isResponse(user)) return user;

  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(30);

  const actorIds = Array.from(new Set(rows.map((r) => r.actorId)));
  const actors = actorIds.length ? await db.select().from(users).where(inArray(users.id, actorIds)) : [];
  const actorMap = new Map(actors.map((a) => [a.id, a]));

  return NextResponse.json({
    notifications: rows.map((n) => ({
      id: n.id,
      type: n.type,
      message: n.message,
      entityId: n.entityId,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
      actor: {
        id: actorMap.get(n.actorId)?.id ?? 0,
        name: actorMap.get(n.actorId)?.name ?? "Someone",
        avatarUrl: actorMap.get(n.actorId)?.avatarUrl ?? "",
      },
    })),
    unreadCount: rows.filter((r) => !r.isRead).length,
  });
}
