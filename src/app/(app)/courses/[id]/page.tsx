import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Trash2, Upload } from "lucide-react";
import { db } from "@/db";
import { deleteMaterial, uploadMaterial } from "@/app/actions/courses";
import { ActionForm, SubmitButton } from "@/components/form";
import { Card, dateFormat, EmptyState, Label, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { formatBytes } from "@/lib/uploads";
import { getCourse } from "@/server/courses";

export const metadata: Metadata = { title: "Course" };

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const course = await getCourse(db, id);
  if (!course) notFound();

  return (
    <>
      <Link href="/courses" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="size-4" /> All courses
      </Link>
      <PageHeader title={`${course.code} · ${course.title}`} description={course.description || `Created by ${course.ownerName}`} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {course.materials.length === 0 ? (
            <EmptyState icon={FileText} title="No materials yet">Be the first to add slides, notes or past papers.</EmptyState>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {course.materials.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-4 py-3">
                  <FileText className="size-5 shrink-0 text-slate-400" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <a href={`/api/materials/${m.id}?view`} target="_blank" rel="noopener" className="block truncate font-medium text-slate-900 hover:text-indigo-600">{m.title}</a>
                    <p className="truncate text-xs text-slate-500">
                      {m.originalName} · {formatBytes(m.size)} · {m.uploadedBy}, {dateFormat.format(m.createdAt)}
                    </p>
                  </div>
                  <a href={`/api/materials/${m.id}`} className="btn-icon" aria-label={`Download ${m.title}`}><Download className="size-4" /></a>
                  {(m.uploadedById === user.id || course.ownerId === user.id) && (
                    <form action={deleteMaterial}>
                      <input type="hidden" name="materialId" value={m.id} />
                      <button type="submit" className="btn-icon hover:text-red-600" aria-label={`Remove ${m.title}`}><Trash2 className="size-4" /></button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card className="h-fit">
          <h2 className="font-semibold text-slate-900">Add material</h2>
          <ActionForm action={uploadMaterial} className="mt-4 space-y-3">
            <input type="hidden" name="courseId" value={course.id} />
            <div>
              <Label htmlFor="title">Title</Label>
              <input id="title" name="title" required placeholder="Lecture 3: Pointers" className="input" />
            </div>
            <div>
              <Label htmlFor="file">File</Label>
              <input id="file" name="file" type="file" required className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700" />
            </div>
            <SubmitButton className="w-full"><Upload className="size-4" />Upload</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
