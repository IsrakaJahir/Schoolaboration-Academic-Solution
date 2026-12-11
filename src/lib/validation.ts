import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(150);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email,
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(128),
});

export const folderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Folder name is required")
    .max(60, "Folder name is too long")
    .regex(/^[\p{L}\p{N} _.()-]+$/u, "Use letters, numbers, spaces and - _ . ( ) only"),
});

export const friendRequestSchema = z.object({ email });

export const shareSchema = z.object({
  fileId: z.coerce.number().int().positive(),
  friendId: z.coerce.number().int().positive(),
});

export const courseSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,4}\s?\d{3}[A-Z]?$/, "Use a course code such as CSE115 or MAT 120"),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().max(500).default(""),
});

export const noteSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  body: z.string().max(20_000).default(""),
});

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Task is required").max(200),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type FormState = { error?: string; success?: string } | undefined;

/** First validation message, for showing in a form. */
export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}
