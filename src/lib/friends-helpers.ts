import { and, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { friendships } from "@/db/schema";

export type FriendStatus = "none" | "pending_sent" | "pending_received" | "friends" | "blocked";

export async function getFriendshipRow(meId: number, otherId: number) {
  const rows = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(eq(friendships.requesterId, meId), eq(friendships.addresseeId, otherId)),
        and(eq(friendships.requesterId, otherId), eq(friendships.addresseeId, meId)),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function getFriendshipStatus(meId: number, otherId: number): Promise<FriendStatus> {
  if (meId === otherId) return "friends";
  const row = await getFriendshipRow(meId, otherId);
  if (!row) return "none";
  if (row.status === "blocked") return "blocked";
  if (row.status === "accepted") return "friends";
  if (row.status === "pending") {
    return row.requesterId === meId ? "pending_sent" : "pending_received";
  }
  return "none";
}

export async function getAcceptedFriendIds(userId: number): Promise<number[]> {
  const rows = await db
    .select()
    .from(friendships)
    .where(
      and(
        or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId)),
        eq(friendships.status, "accepted"),
      ),
    );
  return rows.map((r) => (r.requesterId === userId ? r.addresseeId : r.requesterId));
}
