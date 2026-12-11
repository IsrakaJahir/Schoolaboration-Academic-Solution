import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, FileText, FolderClosed, Quote, Share2 } from "lucide-react";
import { db } from "@/db";
import { Card, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { dashboardStats, listTasks, quoteOfTheDay } from "@/server/planner";
import { listSharedWithMe } from "@/server/files";
import { DueBadge } from "../tasks/due-badge";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [stats, quote, tasks, shared] = await Promise.all([
    dashboardStats(db, user.id),
    quoteOfTheDay(db),
    listTasks(db, user.id),
    listSharedWithMe(db, user.id),
  ]);
  const upcoming = tasks.filter((t) => !t.done).slice(0, 5);
  const firstName = user.name.split(" ")[0];

  const tiles = [
    { label: "Folders", value: stats.folders, icon: FolderClosed, href: "/folders" },
    { label: "Files", value: stats.files, icon: FileText, href: "/folders" },
    { label: "Shared with me", value: stats.sharedWithMe, icon: Share2, href: "/shared" },
    { label: "Open tasks", value: stats.openTasks, icon: CalendarClock, href: "/tasks" },
  ];

  return (
    <>
      <PageHeader title={`Hello, ${firstName}`} description="Here is what is happening in your study space." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200">
            <Icon className="size-5 text-indigo-600" aria-hidden />
            <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </Link>
        ))}
      </div>

      {quote && (
        <Card className="mt-6 flex gap-4 border-indigo-100 bg-indigo-50/60">
          <Quote className="size-6 shrink-0 text-indigo-400" aria-hidden />
          <div>
            <p className="text-slate-800">{quote.text}</p>
            <p className="mt-1 text-sm text-slate-500">{quote.author}</p>
          </div>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Upcoming tasks</h2>
            <Link href="/tasks" className="text-sm text-indigo-600 hover:underline">All tasks</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Nothing due. Add tasks to track assignments and exams.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {upcoming.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="truncate">{t.title}</span>
                  <DueBadge date={t.dueDate} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recently shared with you</h2>
            <Link href="/shared" className="text-sm text-indigo-600 hover:underline">View all</Link>
          </div>
          {shared.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">When friends share files with you, they appear here.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {shared.slice(0, 5).map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <a href={`/api/files/${f.id}`} className="truncate text-slate-800 hover:text-indigo-600">{f.originalName}</a>
                  <span className="shrink-0 text-slate-500">from {f.ownerName}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
