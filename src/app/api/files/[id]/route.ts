import { db } from "@/db";
import { getCurrentUser } from "@/lib/auth/session";
import { fileResponse } from "@/lib/download";
import { getDownloadableFile } from "@/server/files";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });

  // Same response for "doesn't exist" and "not yours", so file ids can't be probed
  const file = await getDownloadableFile(db, user.id, id);
  if (!file) return new Response("Not found", { status: 404 });
  return fileResponse(file, new URL(request.url).searchParams.has("view"));
}
