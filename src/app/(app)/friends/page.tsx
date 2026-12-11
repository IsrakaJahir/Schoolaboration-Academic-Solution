import type { Metadata } from "next";
import { Check, UserMinus, UserPlus, Users, X } from "lucide-react";
import { db } from "@/db";
import { removeFriend, respond, sendRequest } from "@/app/actions/friends";
import { ActionForm, SubmitButton } from "@/components/form";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listFriendData } from "@/server/friends";

export const metadata: Metadata = { title: "Friends" };

function Avatar({ name }: { name: string }) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{initials}</span>;
}

export default async function FriendsPage() {
  const user = await requireUser();
  const { friends, incoming, outgoing } = await listFriendData(db, user.id);

  return (
    <>
      <PageHeader title="Friends" description="Add classmates by email so you can share files with each other." />
      <Card>
        <ActionForm action={sendRequest} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <label htmlFor="email" className="sr-only">Classmate email</label>
          <input id="email" name="email" type="email" required placeholder="classmate@university.edu" className="input sm:flex-1" />
          <SubmitButton><UserPlus className="size-4" />Send request</SubmitButton>
        </ActionForm>
      </Card>

      {incoming.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Requests for you</h2>
          <ul className="space-y-2">
            {incoming.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                <Avatar name={r.other.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{r.other.name}</p>
                  <p className="truncate text-xs text-slate-500">{r.other.email}</p>
                </div>
                <form action={respond}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="accept" value="1" />
                  <SubmitButton className="py-1.5"><Check className="size-4" />Accept</SubmitButton>
                </form>
                <form action={respond}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="accept" value="0" />
                  <button type="submit" className="btn-icon" aria-label={`Decline ${r.other.name}`}><X className="size-4" /></button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Your friends ({friends.length})</h2>
        {friends.length === 0 ? (
          <EmptyState icon={Users} title="No friends yet">Send a request to a classmate&apos;s email address.</EmptyState>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {friends.map((f) => (
              <li key={f.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <Avatar name={f.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{f.name}</p>
                  <p className="truncate text-xs text-slate-500">{f.email}</p>
                </div>
                <form action={removeFriend}>
                  <input type="hidden" name="friendId" value={f.id} />
                  <button type="submit" className="btn-icon hover:text-red-600" aria-label={`Remove ${f.name}`}><UserMinus className="size-4" /></button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      {outgoing.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Waiting for a reply</h2>
          <ul className="flex flex-wrap gap-2">
            {outgoing.map((r) => (
              <li key={r.id} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{r.other.name}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
