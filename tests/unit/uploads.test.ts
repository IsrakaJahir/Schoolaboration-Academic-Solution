import { describe, expect, it } from "vitest";
import { checkUpload, formatBytes, MAX_UPLOAD_BYTES, sanitizeDisplayName, storageName } from "@/lib/uploads";

describe("checkUpload", () => {
  it("accepts allowed document types and ignores extension case", () => {
    const r = checkUpload("Lecture 1.PDF", 1000);
    expect(r).toMatchObject({ ok: true, extension: ".pdf", mimeType: "application/pdf" });
  });

  it.each(["shell.php", "virus.exe", "page.html", "script.svg", "noextension"])("rejects %s", (name) => {
    expect(checkUpload(name, 1000).ok).toBe(false);
  });

  it("rejects empty and oversized files", () => {
    expect(checkUpload("a.pdf", 0).ok).toBe(false);
    expect(checkUpload("a.pdf", MAX_UPLOAD_BYTES + 1).ok).toBe(false);
  });
});

describe("sanitizeDisplayName", () => {
  it("removes directory parts", () => {
    expect(sanitizeDisplayName("../../etc/passwd")).toBe("passwd");
    expect(sanitizeDisplayName("C:\\Users\\me\\notes.txt")).toBe("notes.txt");
  });
  it("removes characters that break headers or HTML", () => {
    expect(sanitizeDisplayName('re"port<1>.pdf')).toBe("report1.pdf");
  });
});

describe("storageName", () => {
  it("is random and keeps only the extension", () => {
    const a = storageName(".pdf");
    expect(a).toMatch(/^[0-9a-f-]{36}\.pdf$/);
    expect(storageName(".pdf")).not.toBe(a);
  });
});

it("formats byte sizes", () => {
  expect(formatBytes(512)).toBe("512 B");
  expect(formatBytes(2048)).toBe("2.0 KB");
  expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
});
