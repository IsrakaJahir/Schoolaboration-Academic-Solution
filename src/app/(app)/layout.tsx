import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { SidebarNav } from "@/components/sidebar";
import { requireUser } from "@/lib/auth/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="md:flex">
      <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:py-6">
          <Link href="/dashboard"><Logo /></Link>
          <form action={logout} className="md:hidden">
            <button type="submit" className="btn-icon" aria-label="Log out"><LogOut className="size-4" /></button>
          </form>
        </div>
        <div className="px-3 pb-3 md:flex-1">
          <SidebarNav />
        </div>
        <div className="hidden items-center gap-3 border-t border-slate-200 px-5 py-4 md:flex">
          <span className="grid size-9 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">{initials}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <form action={logout}>
            <button type="submit" className="btn-icon" title="Log out" aria-label="Log out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
