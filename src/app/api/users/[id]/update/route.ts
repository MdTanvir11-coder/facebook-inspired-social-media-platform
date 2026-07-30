import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2).max(120).optional(),
  bio: z.string().max(300).optional(),
  work: z.string().max(200).optional(),
  education: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  relationship: z.string().max(60).optional(),
  avatarUrl: z.string().optional(),
  coverUrl: z.string().optional(),
  theme: z.enum(["light", "dark"]).optional(),
});

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  if (Number(id) !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const [updated] = await db.update(users).set(parsed.data).where(eq(users.id, user.id)).returning();
  return NextResponse.json({ user: updated });
}
