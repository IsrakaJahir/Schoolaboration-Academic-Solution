"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { createSession, destroySession } from "@/lib/auth/session";
import { firstError, loginSchema, registerSchema, type FormState } from "@/lib/validation";
import { authenticate, registerUser } from "@/server/accounts";
import { toFormError } from "./helpers";

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  try {
    const user = await registerUser(db, parsed.data);
    await createSession(user.id, user.name);
  } catch (e) {
    return toFormError(e);
  }
  redirect("/dashboard");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const user = await authenticate(db, parsed.data.email, parsed.data.password);
  if (!user) return { error: "Incorrect email or password" };
  await createSession(user.id, user.name);
  redirect(safeNext(formData.get("next")));
}

/** Only allow redirects to local paths, never to another site. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard";
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
