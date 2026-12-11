import bcrypt from "bcryptjs";
import { createDb } from "./client.ts";
import { seedQuotes } from "./quotes.ts";
import { courses, users } from "./schema.ts";

const url = process.env.DATABASE_URL ?? "file:./data/schoolaboration.db";
const db = createDb(url, process.env.DATABASE_AUTH_TOKEN || undefined);

await seedQuotes(db);

const demo = await db.select().from(users).limit(1);
if (demo.length === 0) {
  const [user] = await db
    .insert(users)
    .values({ name: "Demo Student", email: "demo@schoolaboration.dev", passwordHash: await bcrypt.hash("demo-password", 12) })
    .returning();
  await db.insert(courses).values([
    { ownerId: user.id, code: "CSE115", title: "Programming Language I", description: "Introduction to programming in C." },
    { ownerId: user.id, code: "MAT120", title: "Calculus and Analytic Geometry I", description: "Limits, derivatives and integrals." },
  ]);
  console.log("Demo user: demo@schoolaboration.dev / demo-password");
}
console.log("Seed complete");
