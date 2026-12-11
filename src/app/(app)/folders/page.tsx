import type { Metadata } from "next";
import Link from "next/link";
import { FolderClosed, FolderPlus } from "lucide-react";
import { db } from "@/db";
import { createFolder } from "@/app/actions/files";
import { ActionForm, SubmitButton } from "@/components/form";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listFolders } from "@/server/files";

export const metadata: Metadata = { title: "My folders" };

export default async function FoldersPage() {
  const user = await requireUser();
  const folders = await listFolders(db, user.id);

  return (
    <>
      <PageHeader title="My folders" description="Organise your study material by course or topic." />
      <Card>
        <ActionForm action={createFolder} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <label htmlFor="name" className="sr-only">Folder name</label>
          <input id="name" name="name" required maxLength={60} placeholder="New folder, e.g. CSE115 Lab Reports" className="input sm:flex-1" />
          <SubmitButton><FolderPlus className="size-4" />Create folder</SubmitButton>
        </ActionForm>
      </Card>

      <div className="mt-6">
        {folders.length === 0 ? (
          <EmptyState icon={FolderClosed} title="No folders yet">Create your first folder above.</EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {folders.map((f) => (
              <li key={f.id}>
                <Link href={`/folders/${f.id}`} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300">
                  <span className="grid size-11 place-items-center rounded-lg bg-amber-50 text-amber-600">
                    <FolderClosed className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-900">{f.name}</span>
                    <span className="text-sm text-slate-500">{f.fileCount} {f.fileCount === 1 ? "file" : "files"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
