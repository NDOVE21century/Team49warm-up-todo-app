"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp } from "./actions";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, {});
  const signingUp = mode === "signup";

  return (
    <form action={formAction} className="auth-form">
      <label htmlFor="email">Email address</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={signingUp ? "new-password" : "current-password"}
        minLength={signingUp ? 8 : undefined}
        placeholder={signingUp ? "At least 8 characters" : "Your password"}
        required
      />
      {state.error && <p className="form-message error" role="alert">{state.error}</p>}
      {state.message && <p className="form-message success" role="status">{state.message}</p>}
      <button className="button primary full-width" type="submit" disabled={pending}>
        {pending ? "Please wait..." : signingUp ? "Create account" : "Log in"}
      </button>
      <p className="auth-switch">
        {signingUp ? "Already have an account?" : "New to Warm Up?"}{" "}
        <Link href={signingUp ? "/login" : "/signup"}>
          {signingUp ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
