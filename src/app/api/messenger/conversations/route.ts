import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { conversationParticipants, conversations, messages, users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { z } from "zod";

export async function GET() {
  const user = await requireAuth();
  if (isResponse(user)) return user;

  const myParticipations = await db
    .select()
    .from(conversationParticipants)
    .where(eq(conversationParticipants.userId, user.id));
  const convIds = myParticipations.map((p) => p.conversationId);
  if (convIds.length === 0) return NextResponse.json({ conversations: [] });

  const convRows = await db.select().from(conversations).where(inArray(conversations.id, convIds));
  const allParticipants = await db
    .select()
    .from(conversationParticipants)
    .where(inArray(conversationParticipants.conversationId, convIds));
  const otherUserIds = Array.from(new Set(allParticipants.filter((p) => p.userId !== user.id).map((p) => p.userId)));
  const userRows = otherUserIds.length ? await db.select().from(users).where(inArray(users.id, otherUserIds)) : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));

  const results = [];
  for (const conv of convRows) {
    const participantIds = allParticipants.filter((p) => p.conversationId === conv.id).map((p) => p.userId);
    const otherIds = participantIds.filter((id) => id !== user.id);
    const lastMsgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conv.id))
      .orderBy(desc(messages.createdAt))
      .limit(1);
    const lastMessage = lastMsgs[0];
    results.push({
      id: conv.id,
      isGroup: conv.isGroup,
      name: conv.isGroup ? conv.name : userMap.get(otherIds[0])?.name ?? "Unknown",
      avatarUrl: conv.isGroup ? "" : userMap.get(otherIds[0])?.avatarUrl ?? "",
      otherUserId: conv.isGroup ? null : otherIds[0] ?? null,
      lastMessage: lastMessage
        ? { content: lastMessage.content, senderId: lastMessage.senderId, createdAt: lastMessage.createdAt.toISOString() }
        : null,
    });
  }

  results.sort((a, b) => {
    const at = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
    const bt = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
    return bt - at;
  });

  return NextResponse.json({ conversations: results });
}

const schema = z.object({ userId: z.number() });

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  const otherId = parsed.data.userId;

  const myConvs = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, user.id));
  const otherConvs = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, otherId));
  const myConvIds = new Set(myConvs.map((c) => c.conversationId));
  const shared = otherConvs.find((c) => myConvIds.has(c.conversationId));

  if (shared) {
    const [conv] = await db.select().from(conversations).where(and(eq(conversations.id, shared.conversationId), eq(conversations.isGroup, false)));
    if (conv) return NextResponse.json({ conversationId: conv.id });
  }

  const [conv] = await db.insert(conversations).values({ isGroup: false }).returning();
  await db.insert(conversationParticipants).values([
    { conversationId: conv.id, userId: user.id },
    { conversationId: conv.id, userId: otherId },
  ]);
  return NextResponse.json({ conversationId: conv.id }, { status: 201 });
}
