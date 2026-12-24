import Link from "next/link";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Reset password — Warm Up" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ update?: string }>;
}) {
  const { update } = await searchParams;
  const updating = update === "1";

  return (
    <main className="auth-page">
      <Link className="brand auth-brand" href="/">
        <span className="brand-mark">w</span>
        <span>warm up</span>
      </Link>
      <section className="auth-card">
        <p className="eyebrow">{updating ? "ONE MORE STEP" : "ACCOUNT RECOVERY"}</p>
        <h1>{updating ? "Choose a new password." : "Let's get you back in."}</h1>
        <p className="auth-description">
          {updating
            ? "Choose a new password to finish resetting your account."
            : "Enter your account email and we’ll send you a secure reset link."}
        </p>
        <AuthForm mode={updating ? "new-password" : "reset"} />
      </section>
      <p className="auth-caption">A little progress goes a long way.</p>
    </main>
  );
}
