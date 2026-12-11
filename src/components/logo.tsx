import { GraduationCap } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight text-slate-900 ${className}`}>
      <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      Schoolaboration
    </span>
  );
}
