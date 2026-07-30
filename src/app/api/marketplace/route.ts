import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ilike, inArray } from "drizzle-orm";
import { db } from "@/db";
import { listings, savedListings, users } from "@/db/schema";
import { requireAuth, isResponse } from "@/lib/api-helpers";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category");
  const viewer = await getCurrentUser();

  const conditions = [ilike(listings.title, `%${q}%`)];
  if (category && category !== "All") conditions.push(eq(listings.category, category));

  const rows = await db.select().from(listings).where(and(...conditions)).orderBy(desc(listings.createdAt));
  const sellerIds = Array.from(new Set(rows.map((r) => r.sellerId)));
  const sellerRows = sellerIds.length ? await db.select().from(users).where(inArray(users.id, sellerIds)) : [];
  const sellerMap = new Map(sellerRows.map((s) => [s.id, s]));

  let savedSet = new Set<number>();
  if (viewer) {
    const rowsS = await db.select().from(savedListings).where(eq(savedListings.userId, viewer.id));
    savedSet = new Set(rowsS.map((s) => s.listingId));
  }

  return NextResponse.json({
    listings: rows.map((l) => ({
      id: l.id,
      title: l.title,
      description: l.description,
      price: l.price,
      category: l.category,
      imageUrl: l.imageUrl,
      location: l.location,
      status: l.status,
      createdAt: l.createdAt.toISOString(),
      seller: { id: sellerMap.get(l.sellerId)?.id, name: sellerMap.get(l.sellerId)?.name, avatarUrl: sellerMap.get(l.sellerId)?.avatarUrl },
      isSaved: savedSet.has(l.id),
    })),
  });
}

const schema = z.object({
  title: z.string().min(2).max(150),
  description: z.string().optional().default(""),
  price: z.number().min(0).default(0),
  category: z.string().optional().default("Other"),
  imageUrl: z.string().optional().default(""),
  location: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (isResponse(user)) return user;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const [listing] = await db.insert(listings).values({ ...parsed.data, sellerId: user.id }).returning();
  return NextResponse.json({ listing }, { status: 201 });
}
