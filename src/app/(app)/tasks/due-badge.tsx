import { daysUntil, dueLabel } from "@/lib/dates";

export function DueBadge({ date, done = false }: { date: string | null; done?: boolean }) {
  if (!date) return null;
  const days = daysUntil(date);
  const label = dueLabel(days);
  const tone = done
    ? "bg-slate-100 text-slate-500"
    : days < 0
      ? "bg-red-50 text-red-700"
      : days <= 2
        ? "bg-amber-50 text-amber-800"
        : "bg-slate-100 text-slate-600";
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{label}</span>;
}
