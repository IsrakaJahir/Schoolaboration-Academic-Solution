import type { Metadata } from "next";
import { NotebookPen, Trash2 } from "lucide-react";
import { db } from "@/db";
import { deleteNote, saveNote } from "@/app/actions/planner";
import { ActionForm, SubmitButton } from "@/components/form";
import { Card, dateFormat, EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listNotes } from "@/server/planner";

export const metadata: Metadata = { title: "Notes" };

export default async function NotesPage() {
  const user = await requireUser();
  const notes = await listNotes(db, user.id);

  return (
    <>
      <PageHeader title="Notes" description="Quick study notes, saved to your account." />
      <Card>
        <ActionForm action={saveNote} className="space-y-3">
          <label htmlFor="new-title" className="sr-only">Title</label>
          <input id="new-title" name="title" required placeholder="Title" className="input font-medium" />
          <label htmlFor="new-body" className="sr-only">Note</label>
          <textarea id="new-body" name="body" rows={4} placeholder="Write something…" className="input" />
          <SubmitButton>Save note</SubmitButton>
        </ActionForm>
      </Card>

      <div className="mt-6">
        {notes.length === 0 ? (
          <EmptyState icon={NotebookPen} title="No notes yet">Your notes will appear here.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {notes.map((n) => (
              <li key={n.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <ActionForm action={saveNote} resetOnSuccess={false} className="space-y-2">
                  <input type="hidden" name="noteId" value={n.id} />
                  <label htmlFor={`title-${n.id}`} className="sr-only">Title</label>
                  <input id={`title-${n.id}`} name="title" defaultValue={n.title} required className="w-full border-0 p-0 font-semibold text-slate-900 focus:ring-0 focus:outline-none" />
                  <label htmlFor={`body-${n.id}`} className="sr-only">Note</label>
                  <textarea id={`body-${n.id}`} name="body" defaultValue={n.body} rows={5} className="w-full resize-y border-0 p-0 text-sm text-slate-700 focus:ring-0 focus:outline-none" />
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                    <span className="text-xs text-slate-400">Edited {dateFormat.format(n.updatedAt)}</span>
                    <SubmitButton variant="secondary" className="px-3 py-1 text-xs">Save</SubmitButton>
                  </div>
                </ActionForm>
                <form action={deleteNote} className="mt-1 text-right">
                  <input type="hidden" name="noteId" value={n.id} />
                  <button type="submit" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600">
                    <Trash2 className="size-3" />Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
