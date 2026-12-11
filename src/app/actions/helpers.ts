import type { FormState } from "@/lib/validation";
import { UserError } from "@/server/errors";

/** Turns known user errors into form messages; rethrows anything unexpected (and Next.js redirects). */
export function toFormError(error: unknown): FormState {
  if (error instanceof UserError) return { error: error.message };
  throw error;
}

export const idFrom = (formData: FormData, key: string) => {
  const value = Number(formData.get(key));
  if (!Number.isInteger(value) || value <= 0) throw new UserError("Invalid request");
  return value;
};
