"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { requireUser } from "@/lib/auth/session";
import { removeFile, saveFile } from "@/lib/storage";
import { checkUpload, storageName } from "@/lib/uploads";
import { firstError, folderSchema, shareSchema, type FormState } from "@/lib/validation";
import * as files from "@/server/files";
import { idFrom, toFormError } from "./helpers";

export async function createFolder(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = folderSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: firstError(parsed.error) };
  try {
    await files.createFolder(db, user.id, parsed.data.name);
  } catch (e) {
    return toFormError(e);
  }
  revalidatePath("/folders");
  return { success: `Folder "${parsed.data.name}" created` };
}

export async function deleteFolder(formData: FormData) {
  const user = await requireUser();
  const stored = await files.deleteFolder(db, user.id, idFrom(formData, "folderId"));
  await Promise.all(stored.map(removeFile));
  revalidatePath("/folders");
  redirect("/folders");
}

export async function uploadFile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const folderId = idFrom(formData, "folderId");
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a file to upload" };
  const check = checkUpload(file.name, file.size);
  if (!check.ok) return { error: check.error };

  const folder = await files.getOwnedFolder(db, user.id, folderId);
  if (!folder) return { error: "Folder not found" };

  const stored = storageName(check.extension);
  await saveFile(stored, file);
  try {
    await files.addFileRecord(db, user.id, folderId, {
      originalName: check.displayName,
      storedName: stored,
      mimeType: check.mimeType,
      size: file.size,
    });
  } catch (e) {
    await removeFile(stored);
    return toFormError(e);
  }
  revalidatePath(`/folders/${folderId}`);
  return { success: `Uploaded ${check.displayName}` };
}

export async function deleteFile(formData: FormData) {
  const user = await requireUser();
  const file = await files.deleteFile(db, user.id, idFrom(formData, "fileId"));
  await removeFile(file.storedName);
  revalidatePath(`/folders/${file.folderId}`);
}

export async function shareFile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = shareSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose a friend to share with" };
  try {
    await files.shareFile(db, user.id, parsed.data.fileId, parsed.data.friendId);
  } catch (e) {
    return toFormError(e);
  }
  revalidatePath("/folders", "layout");
  return { success: "Shared" };
}

export async function unshareFile(formData: FormData) {
  const user = await requireUser();
  await files.unshareFile(db, user.id, idFrom(formData, "fileId"), idFrom(formData, "friendId"));
  revalidatePath("/folders", "layout");
}
