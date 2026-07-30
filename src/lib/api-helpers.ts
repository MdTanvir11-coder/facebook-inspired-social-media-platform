import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import type { PublicUser } from "@/lib/serialize";

export async function requireAuth(): Promise<PublicUser | NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return user;
}

export function isResponse(x: unknown): x is NextResponse {
  return x instanceof NextResponse;
}

export async function notifyUser(params: {
  userId: number;
  actorId: number;
  type: "like" | "comment" | "share" | "friend_request" | "friend_accept" | "message" | "mention" | "group" | "page" | "live";
  entityId?: number | null;
  message: string;
}) {
  if (params.userId === params.actorId) return;
  const { db } = await import("@/db");
  const { notifications } = await import("@/db/schema");
  await db.insert(notifications).values({
    userId: params.userId,
    actorId: params.actorId,
    type: params.type,
    entityId: params.entityId ?? null,
    message: params.message,
  });
}
