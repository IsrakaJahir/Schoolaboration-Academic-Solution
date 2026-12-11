import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold text-indigo-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-500">It may have been deleted, or you may not have access to it.</p>
      <Link href="/dashboard" className="btn btn-primary mt-6">Back to dashboard</Link>
    </div>
  );
}
