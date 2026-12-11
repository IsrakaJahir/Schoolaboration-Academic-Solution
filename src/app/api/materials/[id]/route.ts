import { db } from "@/db";
import { getCurrentUser } from "@/lib/auth/session";
import { fileResponse } from "@/lib/download";
import { getMaterial } from "@/server/courses";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });
  const material = await getMaterial(db, id);
  if (!material) return new Response("Not found", { status: 404 });
  return fileResponse(material, new URL(request.url).searchParams.has("view"));
}
