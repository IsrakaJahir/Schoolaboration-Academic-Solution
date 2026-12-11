"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { requireUser } from "@/lib/auth/session";
import { firstError, noteSchema, taskSchema, type FormState } from "@/lib/validation";
import * as planner from "@/server/planner";
import { idFrom, toFormError } from "./helpers";

export async function saveNote(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = noteSchema.safeParse({ title: formData.get("title"), body: formData.get("body") ?? "" });
  if (!parsed.success) return { error: firstError(parsed.error) };
  try {
    const id = formData.get("noteId");
    if (id) await planner.updateNote(db, user.id, idFrom(formData, "noteId"), parsed.data);
    else await planner.createNote(db, user.id, parsed.data);
  } catch (e) {
    return toFormError(e);
  }
  revalidatePath("/notes");
  return { success: "Note saved" };
}

export async function deleteNote(formData: FormData) {
  const user = await requireUser();
  await planner.deleteNote(db, user.id, idFrom(formData, "noteId"));
  revalidatePath("/notes");
}

export async function addTask(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = taskSchema.safeParse({ title: formData.get("title"), dueDate: formData.get("dueDate") ?? "" });
  if (!parsed.success) return { error: firstError(parsed.error) };
  await planner.createTask(db, user.id, parsed.data);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: "Task added" };
}

export async function toggleTask(formData: FormData) {
  const user = await requireUser();
  await planner.toggleTask(db, user.id, idFrom(formData, "taskId"));
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function deleteTask(formData: FormData) {
  const user = await requireUser();
  await planner.deleteTask(db, user.id, idFrom(formData, "taskId"));
  revalidatePath("/tasks");
}
