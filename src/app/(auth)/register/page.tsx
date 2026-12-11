import type { Metadata } from "next";
import Link from "next/link";
import { register } from "@/app/actions/auth";
import { ActionForm, SubmitButton } from "@/components/form";
import { Label } from "@/components/ui";

export const metadata: Metadata = { title: "Sign up" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-xl font-semibold text-slate-900">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">It takes less than a minute.</p>
      <ActionForm action={register} resetOnSuccess={false} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="name">Full name</Label>
          <input id="name" name="name" autoComplete="name" required minLength={2} className="input" />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="input" />
          <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required className="input" />
        </div>
        <SubmitButton className="w-full">Sign up</SubmitButton>
      </ActionForm>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-indigo-600 hover:underline">Log in</Link>
      </p>
    </>
  );
}
