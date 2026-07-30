import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { z } from "zod";

const schema = z.object({ optionIndex: z.number() });

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const postId = Number(id);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const [post] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const options = (post.pollOptions as { text: string; votes: number[] }[]) || [];
  for (const opt of options) {
    opt.votes = opt.votes.filter((v) => v !== user.id);
  }
  if (options[parsed.data.optionIndex]) {
    options[parsed.data.optionIndex].votes.push(user.id);
  }

  await db.update(posts).set({ pollOptions: options }).where(eq(posts.id, postId));
  return NextResponse.json({ pollOptions: options });
}
