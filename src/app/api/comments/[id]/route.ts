import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { z } from "zod";

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const commentId = Number(id);

  const body = await req.json();
  const parsed = z.object({ content: z.string().min(1).max(2000) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid content" }, { status: 400 });

  const [comment] = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  if (!comment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (comment.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await db.update(comments).set({ content: parsed.data.content, isEdited: true }).where(eq(comments.id, commentId));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const commentId = Number(id);

  const [comment] = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  if (!comment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (comment.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await db.delete(comments).where(eq(comments.id, commentId));
  return NextResponse.json({ ok: true });
}
