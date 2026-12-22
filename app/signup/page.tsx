import Link from "next/link";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Create an account — GEOHEALTH INSIGHT" };

export default function SignupPage() {
  return (
    <main className="auth-page">
      <Link className="brand auth-brand" href="/">
        <span className="brand-mark">w</span>
        <span>warm up</span>
      </Link>
      <section className="auth-card">
        <p className="eyebrow">A FRESH START</p>
        <h1>Make room for<br />what matters.</h1>
        <p className="auth-description">Create an account to save your lists and keep moving.</p>
        <AuthForm mode="signup" />
      </section>
      <p className="auth-caption">A little progress goes a long way.</p>
    </main>
  );
}
