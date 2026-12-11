import { randomUUID } from "node:crypto";
import { extname } from "node:path";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_EXTENSIONS: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".csv": "text/csv",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".zip": "application/zip",
};

export type UploadCheck =
  | { ok: true; extension: string; mimeType: string; displayName: string }
  | { ok: false; error: string };

/** Validates an uploaded file's name and size. The browser-supplied MIME type is never trusted. */
export function checkUpload(name: string, size: number): UploadCheck {
  if (!name || size === 0) return { ok: false, error: "Choose a file to upload" };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: "Files must be 10 MB or smaller" };
  const extension = extname(name).toLowerCase();
  const mimeType = ALLOWED_EXTENSIONS[extension];
  if (!mimeType) {
    return { ok: false, error: `File type not allowed. Allowed: ${Object.keys(ALLOWED_EXTENSIONS).join(", ")}` };
  }
  return { ok: true, extension, mimeType, displayName: sanitizeDisplayName(name) };
}

/** Removes path parts and control characters from a user-supplied file name. */
export function sanitizeDisplayName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "file";
  const cleaned = base.replace(/[\u0000-\u001f\u007f"<>|:*?]/g, "").trim();
  return (cleaned || "file").slice(0, 150);
}

/** Random storage name: never derived from user input. */
export const storageName = (extension: string) => `${randomUUID()}${extension}`;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
