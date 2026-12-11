import Link from "next/link";
import { BookOpen, CheckSquare, FolderClosed, NotebookPen, Share2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";

const FEATURES = [
  { icon: FolderClosed, title: "Organised folders", text: "Keep lecture slides, assignments and past papers in named folders." },
  { icon: Share2, title: "Share with classmates", text: "Add friends by email and share individual files with them." },
  { icon: BookOpen, title: "Course libraries", text: "Every course has a shared library of materials the whole class can add to." },
  { icon: NotebookPen, title: "Notes", text: "Write quick study notes next to your files." },
  { icon: CheckSquare, title: "Tasks and deadlines", text: "Track assignments with due dates; overdue work is highlighted." },
  { icon: ShieldCheck, title: "Secure by default", text: "Hashed passwords, signed sessions, and permission checks on every download." },
];

export default function Home() {
  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-3">
          <Link href="/login" className="btn btn-secondary">Log in</Link>
          <Link href="/register" className="btn btn-primary">Sign up</Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 text-center sm:pt-24">
        <p className="mx-auto w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          Academic collaboration for university students
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
          Your course files, classmates and deadlines in one place
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Schoolaboration helps students organise study material, share it with friends and build course libraries together.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/register" className="btn btn-primary px-6 py-3 text-base">Create a free account</Link>
          <Link href="/login" className="btn btn-secondary px-6 py-3 text-base">I already have one</Link>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-20 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-slate-200 bg-white p-6">
              <Icon className="size-6 text-indigo-600" aria-hidden />
              <h2 className="mt-4 font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-slate-500">
        Schoolaboration · built with Next.js, TypeScript, Tailwind CSS and Drizzle ORM
      </footer>
    </div>
  );
}
