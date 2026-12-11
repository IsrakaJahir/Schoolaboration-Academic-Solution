import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb } from "@/db/client";
import { registerUser } from "@/server/accounts";

/** A fresh, fully migrated in-memory database. */
export async function testDb() {
  const db = createDb(":memory:");
  await db.run("PRAGMA foreign_keys = ON");
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db;
}

export async function makeUser(db: Awaited<ReturnType<typeof testDb>>, name: string) {
  const email = `${name.toLowerCase()}@test.dev`;
  return registerUser(db, { name, email, password: "password123" });
}
