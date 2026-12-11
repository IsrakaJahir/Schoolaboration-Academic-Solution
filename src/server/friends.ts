import { and, eq, or } from "drizzle-orm";
import type { Db } from "@/db/client";
import { friendships, users } from "@/db/schema";
import { UserError } from "./errors";

const between = (a: number, b: number) =>
  or(
    and(eq(friendships.requesterId, a), eq(friendships.addresseeId, b)),
    and(eq(friendships.requesterId, b), eq(friendships.addresseeId, a)),
  );

export async function sendFriendRequest(db: Db, fromId: number, email: string) {
  const target = await db.query.users.findFirst({ where: eq(users.email, email), columns: { id: true, name: true } });
  if (!target) throw new UserError("No student with that email is registered");
  if (target.id === fromId) throw new UserError("You cannot add yourself");

  const existing = await db.query.friendships.findFirst({ where: between(fromId, target.id) });
  if (existing?.status === "accepted") throw new UserError(`You are already friends with ${target.name}`);
  if (existing && existing.requesterId === fromId) throw new UserError("Request already sent");
  if (existing) {
    // They already asked us: accept instead of creating a second request
    await db.update(friendships).set({ status: "accepted" }).where(eq(friendships.id, existing.id));
    return { accepted: true, name: target.name };
  }
  await db.insert(friendships).values({ requesterId: fromId, addresseeId: target.id });
  return { accepted: false, name: target.name };
}

export async function respondToRequest(db: Db, userId: number, requestId: number, accept: boolean) {
  const request = await db.query.friendships.findFirst({
    where: and(eq(friendships.id, requestId), eq(friendships.addresseeId, userId), eq(friendships.status, "pending")),
  });
  if (!request) throw new UserError("Request not found");
  if (accept) await db.update(friendships).set({ status: "accepted" }).where(eq(friendships.id, requestId));
  else await db.delete(friendships).where(eq(friendships.id, requestId));
}

export async function removeFriend(db: Db, userId: number, friendId: number) {
  await db.delete(friendships).where(between(userId, friendId));
}

export async function areFriends(db: Db, a: number, b: number) {
  const row = await db.query.friendships.findFirst({
    where: and(between(a, b), eq(friendships.status, "accepted")),
    columns: { id: true },
  });
  return Boolean(row);
}

export async function listFriendData(db: Db, userId: number) {
  const rows = await db
    .select({
      id: friendships.id,
      status: friendships.status,
      requesterId: friendships.requesterId,
      addresseeId: friendships.addresseeId,
      createdAt: friendships.createdAt,
    })
    .from(friendships)
    .where(or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId)));

  const otherIds = [...new Set(rows.map((r) => (r.requesterId === userId ? r.addresseeId : r.requesterId)))];
  const people = otherIds.length
    ? await db.query.users.findMany({
        where: (u, { inArray }) => inArray(u.id, otherIds),
        columns: { id: true, name: true, email: true },
      })
    : [];
  const byId = new Map(people.map((p) => [p.id, p]));
  const withUser = rows.map((r) => ({
    ...r,
    other: byId.get(r.requesterId === userId ? r.addresseeId : r.requesterId)!,
  }));

  return {
    friends: withUser.filter((r) => r.status === "accepted").map((r) => r.other),
    incoming: withUser.filter((r) => r.status === "pending" && r.addresseeId === userId),
    outgoing: withUser.filter((r) => r.status === "pending" && r.requesterId === userId),
  };
}
