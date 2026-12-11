import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { db } from "@/db";
import { createCourse } from "@/app/actions/courses";
import { ActionForm, SubmitButton } from "@/components/form";
import { Card, EmptyState, Label, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listCourses } from "@/server/courses";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  await requireUser();
  const courses = await listCourses(db);

  return (
    <>
      <PageHeader title="Courses" description="Shared course libraries: everyone in the class can add and download materials." />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {courses.length === 0 ? (
            <EmptyState icon={BookOpen} title="No courses yet">Create the first course library.</EmptyState>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {courses.map((c) => (
                <li key={c.id}>
                  <Link href={`/courses/${c.id}`} className="block h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">{c.code}</span>
                    <h2 className="mt-3 font-semibold text-slate-900">{c.title}</h2>
                    {c.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description}</p>}
                    <p className="mt-4 text-xs text-slate-500">
                      {c.materialCount} {c.materialCount === 1 ? "material" : "materials"} · created by {c.ownerName}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card className="h-fit">
          <h2 className="font-semibold text-slate-900">New course</h2>
          <ActionForm action={createCourse} className="mt-4 space-y-3">
            <div>
              <Label htmlFor="code">Course code</Label>
              <input id="code" name="code" required placeholder="CSE115" className="input uppercase" />
            </div>
            <div>
              <Label htmlFor="title">Title</Label>
              <input id="title" name="title" required placeholder="Programming Language I" className="input" />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <textarea id="description" name="description" rows={3} maxLength={500} className="input" />
            </div>
            <SubmitButton className="w-full"><Plus className="size-4" />Create course</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
