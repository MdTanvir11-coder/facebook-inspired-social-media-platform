import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { listings, users } from "@/db/schema";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const [listing] = await db.select().from(listings).where(eq(listings.id, Number(id))).limit(1);
  if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const [seller] = await db.select().from(users).where(eq(users.id, listing.sellerId)).limit(1);
  return NextResponse.json({
    listing: { ...listing, createdAt: listing.createdAt.toISOString() },
    seller: seller ? { id: seller.id, name: seller.name, avatarUrl: seller.avatarUrl, location: seller.location } : null,
  });
}
