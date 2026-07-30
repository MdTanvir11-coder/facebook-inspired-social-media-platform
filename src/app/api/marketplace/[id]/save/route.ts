import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { savedListings } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const listingId = Number(id);

  const existing = await db
    .select()
    .from(savedListings)
    .where(and(eq(savedListings.listingId, listingId), eq(savedListings.userId, user.id)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(savedListings).where(eq(savedListings.id, existing[0].id));
    return NextResponse.json({ saved: false });
  }
  await db.insert(savedListings).values({ listingId, userId: user.id });
  return NextResponse.json({ saved: true });
}
