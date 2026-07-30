import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { conversationParticipants, messages } from "@/db/schema";
import { requireAuth, isResponse, notifyUser } from "@/lib/api-helpers";
import { z } from "zod";

async function assertParticipant(conversationId: number, userId: number) {
  const rows = await db
    .select()
    .from(conversationParticipants)
    .where(and(eq(conversationParticipants.conversationId, conversationId), eq(conversationParticipants.userId, userId)));
  return rows.length > 0;
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const conversationId = Number(id);

  if (!(await assertParticipant(conversationId, user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);

  const unseen = rows.filter((m) => m.senderId !== user.id && !((m.seenBy as number[]) || []).includes(user.id));
  for (const m of unseen) {
    const seenBy = Array.from(new Set([...(m.seenBy as number[]), user.id]));
    await db.update(messages).set({ seenBy }).where(eq(messages.id, m.id));
  }

  return NextResponse.json({
    messages: rows.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      content: m.content,
      attachmentUrl: m.attachmentUrl,
      attachmentType: m.attachmentType,
      seenBy: unseen.some((u) => u.id === m.id) ? Array.from(new Set([...(m.seenBy as number[]), user.id])) : m.seenBy,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

const schema = z.object({
  content: z.string().optional().default(""),
  attachmentUrl: z.string().optional().default(""),
  attachmentType: z.string().optional().default(""),
});

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const conversationId = Number(id);

  if (!(await assertParticipant(conversationId, user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  if (!parsed.data.content && !parsed.data.attachmentUrl) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  const [message] = await db
    .insert(messages)
    .values({
      conversationId,
      senderId: user.id,
      content: parsed.data.content,
      attachmentUrl: parsed.data.attachmentUrl,
      attachmentType: parsed.data.attachmentType,
      seenBy: [user.id],
    })
    .returning();

  const participants = await db
    .select()
    .from(conversationParticipants)
    .where(eq(conversationParticipants.conversationId, conversationId));
  for (const p of participants) {
    if (p.userId !== user.id) {
      await notifyUser({ userId: p.userId, actorId: user.id, type: "message", entityId: conversationId, message: `${user.name} sent you a message` });
    }
  }

  return NextResponse.json({ message: { ...message, createdAt: message.createdAt.toISOString() } }, { status: 201 });
}
