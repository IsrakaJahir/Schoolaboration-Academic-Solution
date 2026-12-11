import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Trash2, Upload, X } from "lucide-react";
import { db } from "@/db";
import { deleteFile, deleteFolder, shareFile, unshareFile, uploadFile } from "@/app/actions/files";
import { ActionForm, ConfirmSubmit, SubmitButton } from "@/components/form";
import { Card, dateFormat, EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { formatBytes, MAX_UPLOAD_BYTES } from "@/lib/uploads";
import { getOwnedFolder, listFolderFiles } from "@/server/files";
import { listFriendData } from "@/server/friends";

export const metadata: Metadata = { title: "Folder" };

export default async function FolderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const folderId = Number((await params).id);
  if (!Number.isInteger(folderId)) notFound();
  const folder = await getOwnedFolder(db, user.id, folderId);
  if (!folder) notFound();
  const [files, { friends }] = await Promise.all([listFolderFiles(db, user.id, folderId), listFriendData(db, user.id)]);

  return (
    <>
      <Link href="/folders" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="size-4" /> All folders
      </Link>
      <PageHeader title={folder.name} description={`${files.length} ${files.length === 1 ? "file" : "files"}`}>
        <form action={deleteFolder}>
          <input type="hidden" name="folderId" value={folder.id} />
          <ConfirmSubmit message={`Delete "${folder.name}" and all ${files.length} file(s) in it? This cannot be undone.`}>
            <Trash2 className="size-4" />Delete folder
          </ConfirmSubmit>
        </form>
      </PageHeader>

      <Card>
        <ActionForm action={uploadFile} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input type="hidden" name="folderId" value={folder.id} />
          <label htmlFor="file" className="sr-only">File</label>
          <input
            id="file"
            name="file"
            type="file"
            required
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100 sm:flex-1"
          />
          <SubmitButton><Upload className="size-4" />Upload</SubmitButton>
        </ActionForm>
        <p className="mt-2 text-xs text-slate-500">PDF, Office documents, images, text, CSV or ZIP · up to {formatBytes(MAX_UPLOAD_BYTES)}</p>
      </Card>

      <div className="mt-6">
        {files.length === 0 ? (
          <EmptyState icon={FileText} title="This folder is empty">Upload lecture notes, slides or assignments.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {files.map((f) => (
              <li key={f.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <FileText className="size-5 text-slate-400" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <a href={`/api/files/${f.id}?view`} target="_blank" rel="noopener" className="block truncate font-medium text-slate-900 hover:text-indigo-600">
                      {f.originalName}
                    </a>
                    <p className="text-xs text-slate-500">{formatBytes(f.size)} · {dateFormat.format(f.createdAt)}</p>
                  </div>
                  <a href={`/api/files/${f.id}`} className="btn-icon" aria-label={`Download ${f.originalName}`}>
                    <Download className="size-4" />
                  </a>
                  <form action={deleteFile}>
                    <input type="hidden" name="fileId" value={f.id} />
                    <button type="submit" className="btn-icon hover:text-red-600" aria-label={`Delete ${f.originalName}`}>
                      <Trash2 className="size-4" />
                    </button>
                  </form>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  {f.sharedWith.map((s) => (
                    <form key={s.userId} action={unshareFile} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 py-0.5 pl-3 pr-1 text-xs text-indigo-700">
                      {s.name}
                      <input type="hidden" name="fileId" value={f.id} />
                      <input type="hidden" name="friendId" value={s.userId} />
                      <button type="submit" className="rounded-full p-0.5 hover:bg-indigo-100" aria-label={`Stop sharing with ${s.name}`}>
                        <X className="size-3" />
                      </button>
                    </form>
                  ))}
                  {friends.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      <Link href="/friends" className="text-indigo-600 hover:underline">Add friends</Link> to share files.
                    </span>
                  ) : (
                    <ActionForm action={shareFile} className="ml-auto flex items-center gap-2">
                      <input type="hidden" name="fileId" value={f.id} />
                      <label htmlFor={`share-${f.id}`} className="sr-only">Share with</label>
                      <select id={`share-${f.id}`} name="friendId" required defaultValue="" className="input w-44 py-1.5">
                        <option value="" disabled>Share with…</option>
                        {friends
                          .filter((fr) => !f.sharedWith.some((s) => s.userId === fr.id))
                          .map((fr) => (
                            <option key={fr.id} value={fr.id}>{fr.name}</option>
                          ))}
                      </select>
                      <SubmitButton variant="secondary" className="py-1.5">Share</SubmitButton>
                    </ActionForm>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
