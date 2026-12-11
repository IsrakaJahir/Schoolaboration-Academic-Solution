import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { fileShares, files, folders, notes, quotes, tasks } from "@/db/schema";
import { UserError } from "./errors";

// Notes
export const listNotes = (db: Db, ownerId: number) =>
  db.query.notes.findMany({ where: eq(notes.ownerId, ownerId), orderBy: desc(notes.updatedAt) });

export async function createNote(db: Db, ownerId: number, input: { title: string; body: string }) {
  const [note] = await db.insert(notes).values({ ...input, ownerId }).returning();
  return note;
}

export async function updateNote(db: Db, ownerId: number, noteId: number, input: { title: string; body: string }) {
  const result = await db
    .update(notes)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(notes.id, noteId), eq(notes.ownerId, ownerId)))
    .returning({ id: notes.id });
  if (result.length === 0) throw new UserError("Note not found");
}

export async function deleteNote(db: Db, ownerId: number, noteId: number) {
  await db.delete(notes).where(and(eq(notes.id, noteId), eq(notes.ownerId, ownerId)));
}

// Tasks
export const listTasks = (db: Db, ownerId: number) =>
  db.query.tasks.findMany({
    where: eq(tasks.ownerId, ownerId),
    // open tasks first, then by due date (tasks without a date last)
    orderBy: [asc(tasks.done), sql`${tasks.dueDate} IS NULL`, asc(tasks.dueDate), desc(tasks.createdAt)],
  });

export async function createTask(db: Db, ownerId: number, input: { title: string; dueDate?: string }) {
  const [task] = await db.insert(tasks).values({ ownerId, title: input.title, dueDate: input.dueDate ?? null }).returning();
  return task;
}

export async function toggleTask(db: Db, ownerId: number, taskId: number) {
  await db
    .update(tasks)
    .set({ done: sql`NOT ${tasks.done}` })
    .where(and(eq(tasks.id, taskId), eq(tasks.ownerId, ownerId)));
}

export async function deleteTask(db: Db, ownerId: number, taskId: number) {
  await db.delete(tasks).where(and(eq(tasks.id, taskId), eq(tasks.ownerId, ownerId)));
}

// Dashboard
export async function quoteOfTheDay(db: Db, date = new Date()) {
  const all = await db.select().from(quotes).orderBy(quotes.id);
  if (all.length === 0) return null;
  const day = Math.floor(date.getTime() / 86_400_000);
  return all[day % all.length];
}

export async function dashboardStats(db: Db, userId: number) {
  const [[folderCount], [fileCount], [sharedCount], [openTasks]] = await Promise.all([
    db.select({ n: count() }).from(folders).where(eq(folders.ownerId, userId)),
    db.select({ n: count() }).from(files).where(eq(files.ownerId, userId)),
    db.select({ n: count() }).from(fileShares).where(eq(fileShares.sharedWithId, userId)),
    db.select({ n: count() }).from(tasks).where(and(eq(tasks.ownerId, userId), eq(tasks.done, false))),
  ]);
  return { folders: folderCount.n, files: fileCount.n, sharedWithMe: sharedCount.n, openTasks: openTasks.n };
}
