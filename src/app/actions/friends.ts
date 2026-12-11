"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { requireUser } from "@/lib/auth/session";
import { firstError, friendRequestSchema, type FormState } from "@/lib/validation";
import * as friends from "@/server/friends";
import { idFrom, toFormError } from "./helpers";

export async function sendRequest(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = friendRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: firstError(parsed.error) };
  try {
    const result = await friends.sendFriendRequest(db, user.id, parsed.data.email);
    revalidatePath("/friends");
    return { success: result.accepted ? `You and ${result.name} are now friends` : `Request sent to ${result.name}` };
  } catch (e) {
    return toFormError(e);
  }
}

export async function respond(formData: FormData) {
  const user = await requireUser();
  await friends.respondToRequest(db, user.id, idFrom(formData, "requestId"), formData.get("accept") === "1");
  revalidatePath("/friends");
}

export async function removeFriend(formData: FormData) {
  const user = await requireUser();
  await friends.removeFriend(db, user.id, idFrom(formData, "friendId"));
  revalidatePath("/friends");
}
