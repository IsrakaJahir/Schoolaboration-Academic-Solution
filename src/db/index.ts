import "server-only";
import { mkdirSync } from "node:fs";
import { createDb, type Db } from "./client";

const url = process.env.DATABASE_URL ?? "file:./data/schoolaboration.db";
if (url.startsWith("file:./data/")) mkdirSync("./data", { recursive: true });

const globalForDb = globalThis as unknown as { db?: Db };

export const db: Db = globalForDb.db ?? createDb(url, process.env.DATABASE_AUTH_TOKEN || undefined);
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
