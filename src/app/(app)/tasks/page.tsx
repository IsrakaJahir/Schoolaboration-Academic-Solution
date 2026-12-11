import type { Metadata } from "next";
import { CheckSquare, Circle, CircleCheck, Trash2 } from "lucide-react";
import { db } from "@/db";
import { addTask, deleteTask, toggleTask } from "@/app/actions/planner";
import { ActionForm, SubmitButton } from "@/components/form";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listTasks } from "@/server/planner";
import { DueBadge } from "./due-badge";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  const user = await requireUser();
  const tasks = await listTasks(db, user.id);
  const open = tasks.filter((t) => !t.done).length;

  return (
    <>
      <PageHeader title="Tasks" description={`${open} open · ${tasks.length - open} done`} />
      <Card>
        <ActionForm action={addTask} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <label className="sr-only" htmlFor="title">Task</label>
          <input id="title" name="title" required placeholder="e.g. Submit CSE115 lab report" className="input sm:flex-1" />
          <label className="sr-only" htmlFor="dueDate">Due date</label>
          <input id="dueDate" name="dueDate" type="date" className="input sm:w-44" />
          <SubmitButton>Add task</SubmitButton>
        </ActionForm>
      </Card>

      <div className="mt-6">
        {tasks.length === 0 ? (
          <EmptyState icon={CheckSquare} title="No tasks yet">Add assignments, exams and reading with a due date.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                <form action={toggleTask}>
                  <input type="hidden" name="taskId" value={t.id} />
                  <button type="submit" className="btn-icon" aria-label={t.done ? "Mark as not done" : "Mark as done"}>
                    {t.done ? <CircleCheck className="size-5 text-emerald-600" /> : <Circle className="size-5" />}
                  </button>
                </form>
                <span className={`flex-1 text-sm ${t.done ? "text-slate-400 line-through" : "text-slate-800"}`}>{t.title}</span>
                <DueBadge date={t.dueDate} done={t.done} />
                <form action={deleteTask}>
                  <input type="hidden" name="taskId" value={t.id} />
                  <button type="submit" className="btn-icon hover:text-red-600" aria-label={`Delete ${t.title}`}>
                    <Trash2 className="size-4" />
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
