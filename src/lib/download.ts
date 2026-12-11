import "server-only";
import { readStoredFile } from "./storage";

export async function fileResponse(file: { storedName: string; originalName: string; mimeType: string }, inline: boolean) {
  const data = await readStoredFile(file.storedName).catch(() => null);
  if (!data) return new Response("File missing from storage", { status: 404 });
  // Only images and PDFs are shown inline; everything else downloads
  const canInline = inline && (file.mimeType.startsWith("image/") || file.mimeType === "application/pdf");
  const disposition = `${canInline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(file.originalName)}`;
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(data.length),
      "Content-Disposition": disposition,
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
