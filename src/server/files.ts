import { and, count, desc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { fileShares, files, folders, users } from "@/db/schema";
import { areFriends } from "./friends";
import { UserError } from "./errors";

export async function createFolder(db: Db, ownerId: number, name: string) {
  const exists = await db.query.folders.findFirst({
    where: and(eq(folders.ownerId, ownerId), eq(folders.name, name)),
    columns: { id: true },
  });
  if (exists) throw new UserError("You already have a folder with this name");
  const [folder] = await db.insert(folders).values({ ownerId, name }).returning();
  return folder;
}

export async function listFolders(db: Db, ownerId: number) {
  return db
    .select({ id: folders.id, name: folders.name, createdAt: folders.createdAt, fileCount: count(files.id) })
    .from(folders)
    .leftJoin(files, eq(files.folderId, folders.id))
    .where(eq(folders.ownerId, ownerId))
    .groupBy(folders.id)
    .orderBy(folders.name);
}

export async function getOwnedFolder(db: Db, ownerId: number, folderId: number) {
  return db.query.folders.findFirst({ where: and(eq(folders.id, folderId), eq(folders.ownerId, ownerId)) });
}

/** Deletes a folder and its files; returns the stored names so the caller can remove them from disk. */
export async function deleteFolder(db: Db, ownerId: number, folderId: number) {
  const folder = await getOwnedFolder(db, ownerId, folderId);
  if (!folder) throw new UserError("Folder not found");
  const stored = await db.select({ storedName: files.storedName }).from(files).where(eq(files.folderId, folderId));
  await db.delete(folders).where(eq(folders.id, folderId));
  return stored.map((s) => s.storedName);
}

export async function addFileRecord(
  db: Db,
  ownerId: number,
  folderId: number,
  meta: { originalName: string; storedName: string; mimeType: string; size: number },
) {
  const folder = await getOwnedFolder(db, ownerId, folderId);
  if (!folder) throw new UserError("Folder not found");
  const [file] = await db.insert(files).values({ ownerId, folderId, ...meta }).returning();
  return file;
}

export async function listFolderFiles(db: Db, ownerId: number, folderId: number) {
  const rows = await db.query.files.findMany({
    where: and(eq(files.folderId, folderId), eq(files.ownerId, ownerId)),
    orderBy: desc(files.createdAt),
  });
  const shareRows = await db
    .select({ fileId: fileShares.fileId, userId: users.id, name: users.name })
    .from(fileShares)
    .innerJoin(files, eq(files.id, fileShares.fileId))
    .innerJoin(users, eq(users.id, fileShares.sharedWithId))
    .where(eq(files.folderId, folderId));
  return rows.map((f) => ({ ...f, sharedWith: shareRows.filter((s) => s.fileId === f.id) }));
}

export async function deleteFile(db: Db, ownerId: number, fileId: number) {
  const file = await db.query.files.findFirst({ where: and(eq(files.id, fileId), eq(files.ownerId, ownerId)) });
  if (!file) throw new UserError("File not found");
  await db.delete(files).where(eq(files.id, fileId));
  return file;
}

/** Files can only be shared by their owner, and only with accepted friends. */
export async function shareFile(db: Db, ownerId: number, fileId: number, friendId: number) {
  const file = await db.query.files.findFirst({ where: and(eq(files.id, fileId), eq(files.ownerId, ownerId)) });
  if (!file) throw new UserError("File not found");
  if (!(await areFriends(db, ownerId, friendId))) throw new UserError("You can only share files with friends");
  await db.insert(fileShares).values({ fileId, sharedWithId: friendId }).onConflictDoNothing();
}

export async function unshareFile(db: Db, ownerId: number, fileId: number, friendId: number) {
  const file = await db.query.files.findFirst({ where: and(eq(files.id, fileId), eq(files.ownerId, ownerId)) });
  if (!file) throw new UserError("File not found");
  await db.delete(fileShares).where(and(eq(fileShares.fileId, fileId), eq(fileShares.sharedWithId, friendId)));
}

export async function listSharedWithMe(db: Db, userId: number) {
  return db
    .select({
      id: files.id,
      originalName: files.originalName,
      size: files.size,
      sharedAt: fileShares.createdAt,
      ownerName: users.name,
    })
    .from(fileShares)
    .innerJoin(files, eq(files.id, fileShares.fileId))
    .innerJoin(users, eq(users.id, files.ownerId))
    .where(eq(fileShares.sharedWithId, userId))
    .orderBy(desc(fileShares.createdAt));
}

/** Returns the file if the user owns it or it was shared with them; otherwise null. */
export async function getDownloadableFile(db: Db, userId: number, fileId: number) {
  const file = await db.query.files.findFirst({ where: eq(files.id, fileId) });
  if (!file) return null;
  if (file.ownerId === userId) return file;
  const share = await db.query.fileShares.findFirst({
    where: and(eq(fileShares.fileId, fileId), eq(fileShares.sharedWithId, userId)),
    columns: { id: true },
  });
  return share ? file : null;
}
