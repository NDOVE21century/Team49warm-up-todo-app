"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPassword, signIn, signInWithProvider, signUp, updatePassword } from "./actions";

type AuthMode = "login" | "signup" | "reset" | "new-password";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const action = mode === "login"
    ? signIn
    : mode === "signup"
      ? signUp
      : mode === "reset"
        ? resetPassword
        : updatePassword;
  const [state, formAction, pending] = useActionState(action, {});
  const signingUp = mode === "signup";
  const resetting = mode === "reset";
  const settingNewPassword = mode === "new-password";

  return (
    <div>
      <form action={formAction} className="auth-form">
      {!settingNewPassword && (
        <>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </>
      )}
      {!resetting && (
        <>
          <label htmlFor="password">{settingNewPassword ? "New password" : "Password"}</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={signingUp || settingNewPassword ? "new-password" : "current-password"}
            minLength={signingUp || settingNewPassword ? 8 : undefined}
            placeholder={signingUp || settingNewPassword ? "At least 8 characters" : "Your password"}
            required
          />
        </>
      )}
      {state.error && <p className="form-message error" role="alert">{state.error}</p>}
      {state.message && <p className="form-message success" role="status">{state.message}</p>}
      <button className="button primary full-width" type="submit" disabled={pending}>
        {pending
          ? "Please wait..."
          : signingUp
            ? "Create account"
            : resetting
              ? "Send reset link"
              : settingNewPassword
                ? "Update password"
                : "Log in"}
      </button>
      {mode === "login" && (
        <Link className="forgot-password" href="/reset-password">Forgot your password?</Link>
      )}
      </form>
      {mode === "login" && (
        <div className="oauth-options" aria-label="Other sign-in options">
          <form action={signInWithProvider}>
            <input type="hidden" name="provider" value="google" />
            <button className="button oauth-button" type="submit">Continue with Google</button>
          </form>
          <form action={signInWithProvider}>
            <input type="hidden" name="provider" value="github" />
            <button className="button oauth-button" type="submit">Continue with GitHub</button>
          </form>
        </div>
      )}
      <p className="auth-switch">
        {mode === "login"
          ? "New to Warm Up?"
          : mode === "signup"
            ? "Already have an account?"
            : "Back to log in?"}{" "}
        <Link href={mode === "login" ? "/signup" : "/login"}>
          {mode === "login" ? "Create an account" : "Log in"}
        </Link>
      </p>
    </div>
  );
}
