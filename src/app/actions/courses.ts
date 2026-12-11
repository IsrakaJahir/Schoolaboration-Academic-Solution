"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { requireUser } from "@/lib/auth/session";
import { removeFile, saveFile } from "@/lib/storage";
import { checkUpload, storageName } from "@/lib/uploads";
import { courseSchema, firstError, type FormState } from "@/lib/validation";
import * as courses from "@/server/courses";
import { idFrom, toFormError } from "./helpers";

export async function createCourse(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = courseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  try {
    const course = await courses.createCourse(db, user.id, parsed.data);
    revalidatePath("/courses");
    return { success: `Course ${course.code} created` };
  } catch (e) {
    return toFormError(e);
  }
}

const materialTitle = z.string().trim().min(2, "Give the material a title").max(120);

export async function uploadMaterial(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const courseId = idFrom(formData, "courseId");
  const title = materialTitle.safeParse(formData.get("title"));
  if (!title.success) return { error: firstError(title.error) };
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a file to upload" };
  const check = checkUpload(file.name, file.size);
  if (!check.ok) return { error: check.error };

  const stored = storageName(check.extension);
  await saveFile(stored, file);
  try {
    await courses.addMaterial(db, user.id, courseId, {
      title: title.data,
      originalName: check.displayName,
      storedName: stored,
      mimeType: check.mimeType,
      size: file.size,
    });
  } catch (e) {
    await removeFile(stored);
    return toFormError(e);
  }
  revalidatePath(`/courses/${courseId}`);
  return { success: `Added "${title.data}"` };
}

export async function deleteMaterial(formData: FormData) {
  const user = await requireUser();
  const material = await courses.deleteMaterial(db, user.id, idFrom(formData, "materialId"));
  await removeFile(material.storedName);
  revalidatePath(`/courses/${material.courseId}`);
}
