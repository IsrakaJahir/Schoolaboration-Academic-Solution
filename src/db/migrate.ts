import { mkdirSync } from "node:fs";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb } from "./client.ts";

const url = process.env.DATABASE_URL ?? "file:./data/schoolaboration.db";
if (url.startsWith("file:./data/")) mkdirSync("./data", { recursive: true });

const db = createDb(url, process.env.DATABASE_AUTH_TOKEN || undefined);
await migrate(db, { migrationsFolder: "./drizzle" });
console.log("Database migrated:", url);
