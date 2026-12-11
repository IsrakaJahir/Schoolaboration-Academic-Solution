import type { Metadata } from "next";
import { Download, Share2 } from "lucide-react";
import { db } from "@/db";
import { dateFormat, EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { formatBytes } from "@/lib/uploads";
import { listSharedWithMe } from "@/server/files";

export const metadata: Metadata = { title: "Shared with me" };

export default async function SharedPage() {
  const user = await requireUser();
  const files = await listSharedWithMe(db, user.id);

  return (
    <>
      <PageHeader title="Shared with me" description="Files your friends have shared with you." />
      {files.length === 0 ? (
        <EmptyState icon={Share2} title="Nothing shared yet">When a friend shares a file with you, it will appear here.</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">File</th>
                <th className="px-4 py-3 font-medium">Shared by</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Size</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Date</th>
                <th className="px-4 py-3"><span className="sr-only">Download</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {files.map((f) => (
                <tr key={f.id}>
                  <td className="max-w-0 truncate px-4 py-3 font-medium text-slate-900">
                    <a href={`/api/files/${f.id}?view`} target="_blank" rel="noopener" className="hover:text-indigo-600">{f.originalName}</a>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{f.ownerName}</td>
                  <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{formatBytes(f.size)}</td>
                  <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{dateFormat.format(f.sharedAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <a href={`/api/files/${f.id}`} className="btn-icon inline-flex" aria-label={`Download ${f.originalName}`}>
                      <Download className="size-4" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
