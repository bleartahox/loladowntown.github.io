"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const input = "w-full min-h-12 border border-ink/40 bg-white px-3 text-[17px] focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-lola";
  return (
    <form action={action} className="grid max-w-[420px] gap-5">
      <label className="grid gap-1.5">
        <span className="text-[12px] font-bold uppercase tracking-[0.12em]">Email</span>
        <input name="email" type="email" autoComplete="username" required className={input} />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[12px] font-bold uppercase tracking-[0.12em]">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {state.error && (
        <p role="alert" className="font-semibold text-[#8c1d18]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="min-h-12 bg-ink px-6 font-bold text-lola disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
