import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function POST() {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, user.id));
  return NextResponse.json({ ok: true });
}
