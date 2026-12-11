import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { UserError } from "./errors";

// Used so that a login with an unknown email takes as long as one with a wrong password
const DUMMY_HASH = "$2b$12$UWf4aQrC7vS5Wwkm2YO0be8O/AzikzpTkOhO5xSGd64LNnh0maxsG";

export async function registerUser(db: Db, input: { name: string; email: string; password: string }) {
  const taken = await db.query.users.findFirst({ where: eq(users.email, input.email), columns: { id: true } });
  if (taken) throw new UserError("An account with this email already exists");
  const [user] = await db
    .insert(users)
    .values({ name: input.name, email: input.email, passwordHash: await hashPassword(input.password) })
    .returning({ id: users.id, name: users.name, email: users.email });
  return user;
}

export async function authenticate(db: Db, email: string, password: string) {
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return null;
  return { id: user.id, name: user.name, email: user.email };
}
